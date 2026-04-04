// lib/icp/agent-client.ts
// Client-side SDK for interacting with ICP Agent Canister

import { Actor, HttpAgent, Identity } from '@dfinity/agent';
import { Principal } from '@dfinity/principal';

// Canister IDs from environment
const AGENT_CANISTER_ID = process.env.NEXT_PUBLIC_AGENT_CANISTER_ID || '';
const MEMORY_CANISTER_ID = process.env.NEXT_PUBLIC_MEMORY_CANISTER_ID || '';
const CAFFEINE_AI_CANISTER_ID = process.env.NEXT_PUBLIC_CAFFEINE_AI_CANISTER_ID || '';

// IDL factory for Agent Orchestrator
// This would normally be generated from the Motoko code using didc
const agentOrchestratorIdl = {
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
    [],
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
          createNote: IDL.Record({
            title: IDL.Text,
            content: IDL.Text,
            category: IDL.Text,
          }),
          showSchedule: IDL.Record({
            day: IDL.Opt(IDL.Text),
            time: IDL.Opt(IDL.Text),
          }),
          askAgent: IDL.Record({
            agentId: IDL.Text,
            message: IDL.Text,
          }),
        })),
      }),
      err: IDL.Variant({
        InvalidRequest: IDL.Null,
        AIProcessingFailed: IDL.Text,
      }),
    })],
    [],
  ),
  getOrCreateSession: IDL.Func(
    [IDL.Text],
    [IDL.Variant({
      ok: IDL.Text,
      err: IDL.Variant({
        InvalidRequest: IDL.Null,
        InvalidAgentId: IDL.Null,
      }),
    })],
    [],
  ),
  getAgentConfig: IDL.Query(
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
  ),
  getAllAgents: IDL.Query(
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
  ),
  getStats: IDL.Query(
    [],
    [IDL.Record({
      totalRequests: IDL.Nat,
      totalTokensUsed: IDL.Nat,
      totalCyclesUsed: IDL.Nat,
      activeAgents: IDL.Nat,
    })],
  ),
};

// Types
export interface AgentConfig {
  agentId: string;
  name: string;
  description: string;
  systemPrompt: string;
  availableTools: string[];
  maxTokens: number;
  temperature: number;
}

export interface AgentResponse {
  sessionId: string;
  reply: string;
  toolCalls: ToolCall[];
  metadata: {
    model: string;
    tokensUsed: number;
    processingTime: bigint;
    confidence: number;
  };
}

export interface ToolCall {
  toolName: string;
  input: Uint8Array;
  output?: Uint8Array;
  error?: string;
}

export interface VoiceCommand {
  command: string;
  intent: string;
  entities: [string, string][];
  response: string;
  action?: VoiceAction;
}

export type VoiceAction =
  | { navigate: { path: string } }
  | { createNote: { title: string; content: string; category: string } }
  | { showSchedule: { day?: string; time?: string } }
  | { askAgent: { agentId: string; message: string } };

// Client class
export class ICPAgentClient {
  private agent: HttpAgent;
  private actor: Actor;

  constructor(identity?: Identity) {
    const host = process.env.NEXT_PUBLIC_DFX_NETWORK === 'ic' 
      ? 'https://ic0.app' 
      : 'http://localhost:8000';

    this.agent = new HttpAgent({ 
      host, 
      identity,
      fetchOptions: {
        reactNativeRequestLibrary: undefined,
      },
    });

    // Fetch root key for local development
    if (process.env.NEXT_PUBLIC_DFX_NETWORK !== 'ic') {
      this.agent.fetchRootKey().catch(err => {
        console.warn('Unable to fetch root key. Check to ensure local replica is running');
        console.error(err);
      });
    }

    this.actor = Actor.createActor(agentOrchestratorIdl, {
      agent: this.agent,
      canisterId: AGENT_CANISTER_ID,
    });
  }

  // Chat with an agent
  async chat(
    agentId: string,
    message: string,
    sessionId?: string,
    tools: string[] = []
  ): Promise<AgentResponse> {
    const result = await this.actor.chat(agentId, {
      sessionId: sessionId ? [sessionId] : [],
      message,
      context: [],
      tools,
    });

    if ('err' in result) {
      throw new Error(this.parseError(result.err));
    }

    return result.ok;
  }

  // Process voice command
  async processVoiceCommand(command: string): Promise<VoiceCommand> {
    const result = await this.actor.processVoiceCommand(command);

    if ('err' in result) {
      throw new Error('Voice processing failed');
    }

    return result.ok;
  }

  // Get or create session
  async getOrCreateSession(agentId: string): Promise<string> {
    const result = await this.actor.getOrCreateSession(agentId);

    if ('err' in result) {
      throw new Error('Failed to get or create session');
    }

    return result.ok;
  }

  // Get agent configuration
  async getAgentConfig(agentId: string): Promise<AgentConfig | null> {
    return await this.actor.getAgentConfig(agentId);
  }

  // Get all available agents
  async getAllAgents(): Promise<AgentConfig[]> {
    return await this.actor.getAllAgents();
  }

  // Get usage stats
  async getStats(): Promise<{
    totalRequests: number;
    totalTokensUsed: number;
    totalCyclesUsed: number;
    activeAgents: number;
  }> {
    return await this.actor.getStats();
  }

  // Stream chat (simulated with polling for now)
  async *streamChat(
    agentId: string,
    message: string,
    sessionId?: string,
    onChunk?: (chunk: string) => void
  ): AsyncGenerator<string, void, unknown> {
    // For now, just return the full response
    // In production, this would use the streaming endpoint
    const response = await this.chat(agentId, message, sessionId);
    
    // Simulate streaming by yielding chunks
    const chunkSize = 20;
    const text = response.reply;
    
    for (let i = 0; i < text.length; i += chunkSize) {
      const chunk = text.slice(i, i + chunkSize);
      if (onChunk) {
        onChunk(chunk);
      }
      yield chunk;
      
      // Small delay to simulate streaming
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  }

  // Execute voice action
  async executeVoiceAction(action: VoiceAction): Promise<void> {
    if ('navigate' in action) {
      // Navigation is handled client-side via router
      window.location.href = action.navigate.path;
    } else if ('createNote' in action) {
      // Call notes API
      await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(action.createNote),
      });
    } else if ('showSchedule' in action) {
      // Navigation with query params
      const params = new URLSearchParams();
      if (action.showSchedule.day) {
        params.set('day', action.showSchedule.day);
      }
      if (action.showSchedule.time) {
        params.set('time', action.showSchedule.time);
      }
      window.location.href = `/schedule?${params.toString()}`;
    } else if ('askAgent' in action) {
      // Handled by caller - open agent chat
    }
  }

  private parseError(error: any): string {
    if ('InvalidRequest' in error) return 'Invalid request';
    if ('SessionNotFound' in error) return 'Session not found';
    if ('Unauthorized' in error) return 'Unauthorized';
    if ('AIProcessingFailed' in error) return `AI failed: ${error.AIProcessingFailed}`;
    if ('ToolExecutionFailed' in error) return 'Tool execution failed';
    if ('RateLimited' in error) return 'Rate limit exceeded. Please try again later.';
    if ('InsufficientCycles' in error) return 'Service temporarily unavailable (insufficient cycles)';
    if ('InvalidAgentId' in error) return 'Invalid agent ID';
    return 'Unknown error';
  }
}

// Singleton instance
let clientInstance: ICPAgentClient | null = null;

export function getAgentClient(identity?: Identity): ICPAgentClient {
  if (!clientInstance || identity) {
    clientInstance = new ICPAgentClient(identity);
  }
  return clientInstance;
}

// Hook for React components
export function useAgentClient() {
  const [client] = useState(() => getAgentClient());
  return client;
}

// Import IDL from @dfinity/candid
import { IDL } from '@dfinity/candid';
import { useState } from 'react';
