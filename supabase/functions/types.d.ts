// Deno std library
declare module "https://deno.land/std@0.168.0/http/server.ts" {
  export function serve(handler: (request: Request) => Response | Promise<Response>): void;
  export type { Response, Request };
}

// Supabase
declare module "https://esm.sh/@supabase/supabase-js@2.38.4" {
  export * from '@supabase/supabase-js';
}

// OpenAI
declare module "https://esm.sh/openai@4.28.0" {
  export * from 'openai';
  export { default } from 'openai';
}

// Environment variables
declare namespace Deno {
  export interface Env {
    get(key: string): string | undefined;
    set(key: string, value: string): void;
    toObject(): { [key: string]: string };
  }

  export const env: Env;
}

// Additional types for our application
interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatOptions {
  model?: string;
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

interface StreamCallbacks {
  onChunk: (chunk: string) => void;
  onError: (error: Error) => void;
  onComplete: () => void;
}
