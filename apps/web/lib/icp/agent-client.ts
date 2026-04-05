/**
 * Real ICP Agent Client
 * Connects the frontend to ICP canisters
 */

import { Actor, HttpAgent, Identity } from '@dfinity/agent';
import { Principal } from '@dfinity/principal';
import { getAuthManager } from './auth/internet-identity';

// Canister IDs from environment
const AGENT_CANISTER_ID = process.env.NEXT_PUBLIC_AGENT_CANISTER_ID || '';
const MEMORY_CANISTER_ID = process.env.NEXT_PUBLIC_MEMORY_CANISTER_ID || '';
const GOVERNANCE_CANISTER_ID = process.env.NEXT_PUBLIC_GOVERNANCE_CANISTER_ID || '';
const TOKEN_CANISTER_ID = process.env.NEXT_PUBLIC_TOKEN_CANISTER_ID || '';
const CAFFEINE_AI_CANISTER_ID = process.env.NEXT_PUBLIC_CAFFEINE_AI_CANISTER_ID || '';

// ICP Host
const IC_HOST = process.env.NEXT_PUBLIC_DFX_NETWORK === 'ic'
  ? 'https://ic0.app'
  : 'http://localhost:8000';

// Type definitions matching Motoko canisters
export interface AgentRequest {
  sessionId?: string;
  message: string;
  context?: Uint8Array;
  tools: string[];
}

export interface AgentResponse {
  sessionId: string;
  reply: string;
  toolCalls: ToolCall[];
  metadata: ResponseMetadata;
}

export interface ToolCall {
  toolName: string;
  input: Uint8Array;
  output?: Uint8Array;
  error?: string;
}

export interface ResponseMetadata {
  model: string;
  tokensUsed: number;
  processingTime: bigint;
  confidence: number;
}

export interface Session {
  id: string;
  agentId: string;
  userId: Principal;
  status: { active: null } | { archived: null } | { recovered: null };
  createdAt: bigint;
  lastActiveAt: bigint;
  recoveredAt?: bigint;
  contextSnapshot: Uint8Array;
  vectorClock: VectorClock;
}

export interface VectorClock {
  hermes: number;
  spacebot: number;
}

export interface AgentConfig {
  agentId: string;
  name: string;
  description: string;
  systemPrompt: string;
  availableTools: string[];
  maxTokens: number;
  temperature: number;
}

export interface AgentStats {
  totalRequests: number;
  totalTokensUsed: number;
  totalCyclesUsed: number;
  activeAgents: number;
}

export interface MemoryStats {
  totalSessions: number;
  totalMessages: number;
  totalToolOutputs: number;
  totalPreferences: number;
}

// Error types
export class AgentError extends Error {
  constructor(
    message: string,
    public code: 'InvalidRequest' | 'SessionNotFound' | 'Unauthorized' | 
                 'AIProcessingFailed' | 'ToolExecutionFailed' | 'RateLimited' | 
                 'InsufficientCycles' | 'InvalidAgentId' | 'NetworkError'
  ) {
    super(message);
    this.name = 'AgentError';
  }
}

/**
 * Agent Canister Client
 */
export class AgentCanister {
  private actor: any;
  private agent: HttpAgent;

  constructor(identity?: Identity) {
    this.agent = new HttpAgent({
      host: IC_HOST,
      identity,
    });

    // Fetch root key for local development
    if (process.env.NEXT_PUBLIC_DFX_NETWORK !== 'ic') {
      this.agent.fetchRootKey().catch(console.error);
    }

    // Create actor
    this.actor = Actor.createActor(agentIdlFactory, {
      agent: this.agent,
      canisterId: AGENT_CANISTER_ID,
    });
  }

  /**
   * Create authenticated instance
   */
  static async create(): Promise<AgentCanister> {
    const authManager = getAuthManager();
    const identity = authManager.getIdentity();
    
    if (!identity) {
      throw new AgentError('Not authenticated', 'Unauthorized');
    }

    return new AgentCanister(identity);
  }

  /**
   * Create anonymous instance (for public queries)
   */
  static createAnonymous(): AgentCanister {
    return new AgentCanister();
  }

  /**
   * Chat with an agent
   */
  async chat(agentId: string, request: AgentRequest): Promise<AgentResponse> {
    try {
      const result = await this.actor.chat(agentId, {
        sessionId: request.sessionId ? [request.sessionId] : [],
        message: request.message,
        context: request.context ? [Array.from(request.context)] : [],
        tools: request.tools,
      });

      if ('err' in result) {
        const error = result.err;
        if ('RateLimited' in error) {
          throw new AgentError('Rate limit exceeded. Try again later.', 'RateLimited');
        } else if ('Unauthorized' in error) {
          throw new AgentError('Not authorized', 'Unauthorized');
        } else if ('AIProcessingFailed' in error) {
          throw new AgentError(error.AIProcessingFailed, 'AIProcessingFailed');
        } else if ('InvalidAgentId' in error) {
          throw new AgentError('Invalid agent ID', 'InvalidAgentId');
        } else if ('SessionNotFound' in error) {
          throw new AgentError('Session not found', 'SessionNotFound');
        } else {
          throw new AgentError('Request failed', 'InvalidRequest');
        }
      }

      const response = result.ok;
      return {
        sessionId: response.sessionId,
        reply: response.reply,
        toolCalls: response.toolCalls.map((t: any) => ({
          toolName: t.toolName,
          input: new Uint8Array(t.input),
          output: t.output ? new Uint8Array(t.output) : undefined,
          error: t.error?.[0],
        })),
        metadata: {
          model: response.metadata.model,
          tokensUsed: Number(response.metadata.tokensUsed),
          processingTime: response.metadata.processingTime,
          confidence: response.metadata.confidence,
        },
      };
    } catch (error) {
      if (error instanceof AgentError) throw error;
      throw new AgentError(
        error instanceof Error ? error.message : 'Network error',
        'NetworkError'
      );
    }
  }

  /**
   * Get or create a session
   */
  async getOrCreateSession(agentId: string): Promise<string> {
    try {
      const result = await this.actor.getOrCreateSession(agentId);

      if ('err' in result) {
        throw new AgentError('Failed to create session', 'InvalidRequest');
      }

      return result.ok;
    } catch (error) {
      if (error instanceof AgentError) throw error;
      throw new AgentError('Network error', 'NetworkError');
    }
  }

  /**
   * Process voice command
   */
  async processVoiceCommand(command: string): Promise<{
    command: string;
    intent: string;
    entities: [string, string][];
    response: string;
    action?: any;
  }> {
    try {
      const result = await this.actor.processVoiceCommand(command);

      if ('err' in result) {
        throw new AgentError('Voice processing failed', 'AIProcessingFailed');
      }

      const response = result.ok;
      return {
        command: response.command,
        intent: response.intent,
        entities: response.entities,
        response: response.response,
        action: response.action?.[0],
      };
    } catch (error) {
      if (error instanceof AgentError) throw error;
      throw new AgentError('Network error', 'NetworkError');
    }
  }

  /**
   * Get agent configuration
   */
  async getAgentConfig(agentId: string): Promise<AgentConfig | null> {
    try {
      const result = await this.actor.getAgentConfig(agentId);
      
      if (!result?.[0]) return null;

      const config = result[0];
      return {
        agentId: config.agentId,
        name: config.name,
        description: config.description,
        systemPrompt: config.systemPrompt,
        availableTools: config.availableTools,
        maxTokens: Number(config.maxTokens),
        temperature: config.temperature,
      };
    } catch (error) {
      console.error('Failed to get agent config:', error);
      return null;
    }
  }

  /**
   * Get all agent configurations
   */
  async getAllAgents(): Promise<AgentConfig[]> {
    try {
      const result = await this.actor.getAllAgents();
      
      return result.map((config: any) => ({
        agentId: config.agentId,
        name: config.name,
        description: config.description,
        systemPrompt: config.systemPrompt,
        availableTools: config.availableTools,
        maxTokens: Number(config.maxTokens),
        temperature: config.temperature,
      }));
    } catch (error) {
      console.error('Failed to get agents:', error);
      return [];
    }
  }

  /**
   * Get canister stats
   */
  async getStats(): Promise<AgentStats> {
    try {
      const result = await this.actor.getStats();
      
      return {
        totalRequests: Number(result.totalRequests),
        totalTokensUsed: Number(result.totalTokensUsed),
        totalCyclesUsed: Number(result.totalCyclesUsed),
        activeAgents: Number(result.activeAgents),
      };
    } catch (error) {
      console.error('Failed to get stats:', error);
      return {
        totalRequests: 0,
        totalTokensUsed: 0,
        totalCyclesUsed: 0,
        activeAgents: 0,
      };
    }
  }
}

/**
 * Memory Store Canister Client
 */
export class MemoryCanister {
  private actor: any;
  private agent: HttpAgent;

  constructor(identity?: Identity) {
    this.agent = new HttpAgent({
      host: IC_HOST,
      identity,
    });

    if (process.env.NEXT_PUBLIC_DFX_NETWORK !== 'ic') {
      this.agent.fetchRootKey().catch(console.error);
    }

    this.actor = Actor.createActor(memoryIdlFactory, {
      agent: this.agent,
      canisterId: MEMORY_CANISTER_ID,
    });
  }

  static async create(): Promise<MemoryCanister> {
    const authManager = getAuthManager();
    const identity = authManager.getIdentity();
    
    if (!identity) {
      throw new AgentError('Not authenticated', 'Unauthorized');
    }

    return new MemoryCanister(identity);
  }

  /**
   * Get storage stats
   */
  async getStorageStats(): Promise<MemoryStats> {
    try {
      const result = await this.actor.getStorageStats();
      
      return {
        totalSessions: Number(result.totalSessions),
        totalMessages: Number(result.totalMessages),
        totalToolOutputs: Number(result.totalToolOutputs),
        totalPreferences: Number(result.totalPreferences),
      };
    } catch (error) {
      console.error('Failed to get memory stats:', error);
      return {
        totalSessions: 0,
        totalMessages: 0,
        totalToolOutputs: 0,
        totalPreferences: 0,
      };
    }
  }

  /**
   * Get user stats
   */
  async getUserStats(): Promise<{
    sessionCount: number;
    messageCount: number;
    storageUsed: number;
  }> {
    try {
      const authManager = getAuthManager();
      const identity = authManager.getIdentity();
      
      if (!identity) {
        throw new AgentError('Not authenticated', 'Unauthorized');
      }

      const result = await this.actor.getUserStats(identity.getPrincipal());
      
      return {
        sessionCount: Number(result.sessionCount),
        messageCount: Number(result.messageCount),
        storageUsed: Number(result.storageUsed),
      };
    } catch (error) {
      console.error('Failed to get user stats:', error);
      return {
        sessionCount: 0,
        messageCount: 0,
        storageUsed: 0,
      };
    }
  }
}

// Candid IDL factories (simplified - use generated ones in production)
const agentIdlFactory = ({ IDL }: { IDL: any }) => {
  return IDL.Service({
    chat: IDL.Func(
      [IDL.Text, IDL.Record({
        sessionId: IDL.Opt(IDL.Text),
        message: IDL.Text,
        context: IDL.Opt(IDL.Vec(IDL.Nat8)),
        tools: IDL.Vec(IDL.Text),
      })],
      [IDL.Variant({
        ok: IDL.Record({
          sessionId: IDL.Text,
          reply: IDL.Text,
          toolCalls: IDL.Vec(IDL.Record({
            toolName: IDL.Text,
            input: IDL.Vec(IDL.Nat8),
            output: IDL.Opt(IDL.Vec(IDL.Nat8)),
            error: IDL.Opt(IDL.Text),
          })),
          metadata: IDL.Record({
            model: IDL.Text,
            tokensUsed: IDL.Nat,
            processingTime: IDL.Nat64,
            confidence: IDL.Float64,
          }),
        }),
        err: IDL.Variant({
          InvalidRequest: IDL.Null,
          SessionNotFound: IDL.Null,
          Unauthorized: IDL.Null,
          AIProcessingFailed: IDL.Text,
          ToolExecutionFailed: IDL.Text,
          RateLimited: IDL.Null,
          InsufficientCycles: IDL.Null,
          InvalidAgentId: IDL.Null,
        }),
      })],
      []
    ),
    getOrCreateSession: IDL.Func(
      [IDL.Text],
      [IDL.Variant({ ok: IDL.Text, err: IDL.Variant({ InvalidRequest: IDL.Null }) })],
      []
    ),
    processVoiceCommand: IDL.Func(
      [IDL.Text],
      [IDL.Variant({
        ok: IDL.Record({
          command: IDL.Text,
          intent: IDL.Text,
          entities: IDL.Vec(IDL.Tuple(IDL.Text, IDL.Text)),
          response: IDL.Text,
          action: IDL.Opt(IDL.Variant({
            navigate: IDL.Record({ path: IDL.Text }),
            createNote: IDL.Record({ title: IDL.Text, content: IDL.Text, category: IDL.Text }),
            showSchedule: IDL.Record({ day: IDL.Opt(IDL.Text), time: IDL.Opt(IDL.Text) }),
            askAgent: IDL.Record({ agentId: IDL.Text, message: IDL.Text }),
          })),
        }),
        err: IDL.Variant({ InvalidRequest: IDL.Null }),
      })],
      []
    ),
    getAgentConfig: IDL.Func(
      [IDL.Text],
      [IDL.Opt(IDL.Record({
        agentId: IDL.Text,
        name: IDL.Text,
        description: IDL.Text,
        systemPrompt: IDL.Text,
        availableTools: IDL.Vec(IDL.Text),
        maxTokens: IDL.Nat,
        temperature: IDL.Float64,
      }))],
      ['query']
    ),
    getAllAgents: IDL.Func(
      [],
      [IDL.Vec(IDL.Record({
        agentId: IDL.Text,
        name: IDL.Text,
        description: IDL.Text,
        systemPrompt: IDL.Text,
        availableTools: IDL.Vec(IDL.Text),
        maxTokens: IDL.Nat,
        temperature: IDL.Float64,
      }))],
      ['query']
    ),
    getStats: IDL.Func(
      [],
      [IDL.Record({
        totalRequests: IDL.Nat,
        totalTokensUsed: IDL.Nat,
        totalCyclesUsed: IDL.Nat,
        activeAgents: IDL.Nat,
      })],
      ['query']
    ),
  });
};

const memoryIdlFactory = ({ IDL }: { IDL: any }) => {
  return IDL.Service({
    getStorageStats: IDL.Func(
      [],
      [IDL.Record({
        totalSessions: IDL.Nat,
        totalMessages: IDL.Nat,
        totalToolOutputs: IDL.Nat,
        totalPreferences: IDL.Nat,
      })],
      ['query']
    ),
    getUserStats: IDL.Func(
      [IDL.Principal],
      [IDL.Record({
        sessionCount: IDL.Nat,
        messageCount: IDL.Nat,
        storageUsed: IDL.Nat,
      })],
      ['query']
    ),
  });
};

// Export singleton instances
export const agentCanister = AgentCanister.createAnonymous();
