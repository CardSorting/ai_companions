export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: Date;
  metadata?: Record<string, unknown>;
}

export interface ChatOptions {
  model?: string;
  temperature?: number;
  max_tokens?: number;
}

export interface StreamCallbacks {
  onChunk: (chunk: string) => void;
  onError: (error: Error) => void;
  onComplete: () => void;
}

export interface IChatService {
  sendMessage(content: string, options?: ChatOptions): Promise<ChatMessage>;
  streamMessage(
    content: string,
    callbacks: StreamCallbacks,
    options?: ChatOptions
  ): Promise<void>;
  getHistory(): Promise<ChatMessage[]>;
  clearHistory(): Promise<void>;
}
