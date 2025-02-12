import { supabase } from './supabase';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatOptions {
  model?: string;
  temperature?: number;
  max_tokens?: number;
}

export interface ChatResponse {
  message: ChatMessage;
}

class ChatService {
  private readonly functionName = 'chat';

  async sendMessage(
    messages: ChatMessage[],
    options?: ChatOptions
  ): Promise<ChatResponse> {
    const { data, error } = await supabase.functions.invoke<ChatResponse>(
      this.functionName,
      {
        body: { messages, options },
      }
    );

    if (error) {
      throw new Error(`Chat error: ${error.message}`);
    }

    if (!data) {
      throw new Error('No response from chat function');
    }

    return data;
  }

  async streamMessage(
    messages: ChatMessage[],
    options: ChatOptions,
    callbacks: {
      onChunk: (chunk: string) => void;
      onError: (error: Error) => void;
      onComplete: () => void;
    }
  ): Promise<void> {
    try {
      const response = await supabase.functions.invoke<ReadableStream>(
        this.functionName,
        {
          body: { messages, options },
          headers: {
            Accept: 'text/event-stream',
          },
        }
      );

      if (!response.data) {
        throw new Error('No response from chat function');
      }

      const reader = response.data.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        while (true) {
          const lineEnd = buffer.indexOf('\n');
          if (lineEnd === -1) break;

          const line = buffer.slice(0, lineEnd).trim();
          buffer = buffer.slice(lineEnd + 1);

          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              callbacks.onComplete();
              break;
            }

            try {
              const parsed = JSON.parse(data);
              const content = parsed.content;
              if (content) {
                callbacks.onChunk(content);
              }
            } catch (e) {
              // Ignore invalid JSON
            }
          }
        }
      }
    } catch (error) {
      callbacks.onError(error instanceof Error ? error : new Error('Unknown error occurred'));
    }
  }

  async getConversationHistory(): Promise<ChatMessage[]> {
    const { data, error } = await supabase
      .from('conversations')
      .select('messages')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      throw new Error(`Failed to fetch conversation history: ${error.message}`);
    }

    return data?.messages || [];
  }

  async clearConversationHistory(): Promise<void> {
    const { error } = await supabase
      .from('conversations')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all conversations

    if (error) {
      throw new Error(`Failed to clear conversation history: ${error.message}`);
    }
  }
}

export const chatService = new ChatService();
