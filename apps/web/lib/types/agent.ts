// lib/types/agent.ts
// Agent types

export interface AgentConfig {
  agentId: string;
  name: string;
  description: string;
  systemPrompt: string;
  availableTools: string[];
  maxTokens: number;
  temperature: number;
  icon?: string;
  color?: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'agent' | 'system';
  content: string;
  timestamp: number;
  metadata?: {
    tokensUsed?: number;
    model?: string;
    processingTime?: number;
  };
}

export interface AgentSession {
  id: string;
  agentId: string;
  messages: AgentMessage[];
  createdAt: number;
  lastActiveAt: number;
  context?: Record<string, unknown>;
}

export interface ToolCall {
  toolName: string;
  input: unknown;
  output?: unknown;
  error?: string;
}

export interface AgentResponse {
  sessionId: string;
  reply: string;
  toolCalls: ToolCall[];
  metadata: {
    model: string;
    tokensUsed: number;
    processingTime: number;
    confidence: number;
  };
}
