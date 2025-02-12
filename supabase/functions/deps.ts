// Standard library exports
export { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// Third party dependencies
export { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";
export type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

// OpenAI exports
export { default as OpenAI } from "https://esm.sh/openai@4.28.0";

// Types
export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type ChatOptions = {
  model?: string;
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
};

export type StreamCallbacks = {
  onChunk: (chunk: string) => void;
  onError: (error: Error) => void;
  onComplete: () => void;
};

export type ChatCompletion = {
  choices: Array<{
    message?: ChatMessage;
    delta?: {
      content?: string;
    };
  }>;
};

// Re-export common web types
export type { Request } from "https://deno.land/std@0.168.0/http/server.ts";
