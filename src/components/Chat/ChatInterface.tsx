import { useState, useCallback, FormEvent, useEffect } from 'react';
import { useChat } from '../../hooks/useChat';

interface ChatInterfaceProps {
  onError?: (error: Error) => void;
}

export function ChatInterface({ onError }: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const {
    messages,
    isLoading,
    isStreaming,
    sendMessage,
    streamMessage,
    stopStreaming,
    loadHistory,
  } = useChat({ onError });

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!input.trim() || isLoading || isStreaming) return;

      const message = input.trim();
      setInput('');

      // Use streaming by default
      await streamMessage(message, {
        model: 'sophosympatheia/rogue-rose-103b-v0.2:free',
        temperature: 0.7,
        max_tokens: 1000,
      });
    },
    [input, isLoading, isStreaming, streamMessage]
  );

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto p-4">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg ${
              message.role === 'user'
                ? 'bg-blue-100 ml-auto max-w-[80%]'
                : 'bg-gray-100 mr-auto max-w-[80%]'
            }`}
          >
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
        ))}
        {isLoading && (
          <div className="bg-gray-100 p-4 rounded-lg mr-auto max-w-[80%]">
            <p>Thinking...</p>
          </div>
        )}
      </div>

      {/* Input form */}
      <form onSubmit={handleSubmit} className="flex space-x-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={isLoading || isStreaming}
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={stopStreaming}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-400"
          >
            Send
          </button>
        )}
      </form>
    </div>
  );
}
