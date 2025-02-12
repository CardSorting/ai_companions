import { OpenAI, ChatMessage, ChatOptions, ChatCompletion } from '../../deps.ts';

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
    messages: ChatMessage[],
    options: ChatOptions = {}
  ): Promise<ChatCompletion> {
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
    }) as Promise<ChatCompletion>;
  }

  async streamChatCompletion(
    messages: ChatMessage[],
    options: ChatOptions = {}
  ): Promise<AsyncIterable<ChatCompletion>> {
    return this.createChatCompletion(messages, { ...options, stream: true }) as unknown as AsyncIterable<ChatCompletion>;
  }
}

export const createOpenRouterClient = (config: OpenRouterConfig): OpenRouterClient => {
  return new OpenRouterClient(config);
};
