import { OpenAI } from '../../deps.ts';

interface OpenRouterConfig {
  apiKey: string;
  siteUrl: string;
  siteName: string;
}

export class OpenRouterClient {
  private client: OpenAI;

  constructor(config: OpenRouterConfig) {
    this.client = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: config.apiKey,
      defaultHeaders: {
        'HTTP-Referer': config.siteUrl,
        'X-Title': config.siteName,
      },
    });
  }

  async createChatCompletion(
    messages: Array<{ role: 'user' | 'assistant'; content: string }>,
    options: {
      model?: string;
      temperature?: number;
      max_tokens?: number;
      stream?: boolean;
    } = {}
  ) {
    const {
      model = 'sophosympatheia/rogue-rose-103b-v0.2:free',
      temperature = 0.7,
      max_tokens = 1000,
      stream = false,
    } = options;

    return this.client.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens,
      stream,
    });
  }

  async streamChatCompletion(
    messages: Array<{ role: 'user' | 'assistant'; content: string }>,
    options: {
      model?: string;
      temperature?: number;
      max_tokens?: number;
    } = {}
  ) {
    return this.createChatCompletion(messages, { ...options, stream: true });
  }
}

export const createOpenRouterClient = (config: OpenRouterConfig) => {
  return new OpenRouterClient(config);
};
