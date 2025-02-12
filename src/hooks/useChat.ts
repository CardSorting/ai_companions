import { useState, useCallback, useRef } from 'react';
import { chatService, ChatMessage, ChatOptions } from '../services/chat';

interface UseChatOptions {
  onError?: (error: Error) => void;
}

export function useChat({ onError }: UseChatOptions = {}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (content: string, options?: ChatOptions) => {
      try {
        setIsLoading(true);
        const newMessage: ChatMessage = { role: 'user', content };
        setMessages((prev) => [...prev, newMessage]);

        const response = await chatService.sendMessage(
          [...messages, newMessage],
          options
        );

        setMessages((prev) => [...prev, response.message]);
      } catch (error) {
        onError?.(error instanceof Error ? error : new Error('Failed to send message'));
      } finally {
        setIsLoading(false);
      }
    },
    [messages, onError]
  );

  const streamMessage = useCallback(
    async (content: string, options?: ChatOptions) => {
      try {
        setIsStreaming(true);
        const newMessage: ChatMessage = { role: 'user', content };
        setMessages((prev) => [...prev, newMessage]);

        let streamedContent = '';
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: '',
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Create new AbortController for this stream
        abortControllerRef.current = new AbortController();

        await chatService.streamMessage(
          [...messages, newMessage],
          options || {},
          {
            onChunk: (chunk) => {
              streamedContent += chunk;
              setMessages((prev) => [
                ...prev.slice(0, -1),
                { ...assistantMessage, content: streamedContent },
              ]);
            },
            onError: (error) => {
              onError?.(error);
              setIsStreaming(false);
            },
            onComplete: () => {
              setIsStreaming(false);
              abortControllerRef.current = null;
            },
          }
        );
      } catch (error) {
        onError?.(error instanceof Error ? error : new Error('Failed to stream message'));
        setIsStreaming(false);
      }
    },
    [messages, onError]
  );

  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const history = await chatService.getConversationHistory();
      setMessages(history);
    } catch (error) {
      onError?.(error instanceof Error ? error : new Error('Failed to load chat history'));
    }
  }, [onError]);

  const clearHistory = useCallback(async () => {
    try {
      await chatService.clearConversationHistory();
      setMessages([]);
    } catch (error) {
      onError?.(error instanceof Error ? error : new Error('Failed to clear chat history'));
    }
  }, [onError]);

  return {
    messages,
    isLoading,
    isStreaming,
    sendMessage,
    streamMessage,
    stopStreaming,
    loadHistory,
    clearHistory,
  };
}
