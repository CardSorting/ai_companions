import { serve, createClient } from '../deps.ts';
import { corsHeaders, handleCors, applyCors } from '../shared/middleware/cors.ts';
import { createAuthMiddleware } from '../shared/middleware/auth.ts';
import { createOpenRouterClient } from '../shared/utils/openRouter.ts';
import { config } from '../shared/config.ts';

// Initialize clients
const supabase = createClient(config.supabase.url, config.supabase.serviceKey);
const authMiddleware = createAuthMiddleware(
  config.supabase.url,
  config.supabase.serviceKey
);
const openRouter = createOpenRouterClient({
  apiKey: config.openRouter.apiKey,
  siteUrl: config.site.url,
  siteName: config.site.name,
});

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  options?: {
    model?: string;
    temperature?: number;
    max_tokens?: number;
  };
}

interface DenoRequest extends Request {
  user?: {
    id: string;
    [key: string]: unknown;
  };
}

serve(async (req: DenoRequest) => {
  // Handle CORS
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    // Authenticate request
    const authResponse = await authMiddleware.handleAuth(req);
    if (authResponse) return applyCors(authResponse);

    // Only allow POST requests
    if (req.method !== 'POST') {
      return applyCors(
        new Response(JSON.stringify({ error: 'Method not allowed' }), {
          status: 405,
          headers: { 'Content-Type': 'application/json' },
        })
      );
    }

    // Parse request body
    const requestData = await req.json();
    const { messages, options = {} } = requestData as ChatRequest;

    // Validate request
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return applyCors(
        new Response(
          JSON.stringify({ error: 'Invalid request: messages array is required' }),
          {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          }
        )
      );
    }

    // Get user from request (added by auth middleware)
    const user = req.user;
    if (!user) {
      throw new Error('User not found in request');
    }

    // Store conversation in Supabase
    const { error: dbError } = await supabase
      .from('conversations')
      .insert({
        user_id: user.id,
        messages: messages,
      });

    if (dbError) {
      console.error('Error storing conversation:', dbError);
      // Continue with chat even if storage fails
    }

    // Handle streaming if requested
    const isStreaming = req.headers.get('accept') === 'text/event-stream';
    if (isStreaming) {
      const stream = await openRouter.streamChatCompletion(messages, options);
      const readable = new ReadableStream({
        async start(controller) {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
              controller.enqueue(
                `data: ${JSON.stringify({ content })}\n\n`
              );
            }
          }
          controller.enqueue('data: [DONE]\n\n');
          controller.close();
        },
      });

      return applyCors(
        new Response(readable, {
          headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
          },
        })
      );
    }

    // Handle regular request
    const completion = await openRouter.createChatCompletion(messages, options);
    const response = completion.choices[0]?.message;

    if (!response) {
      throw new Error('No response from AI');
    }

    // Store AI response
    const { error: updateError } = await supabase
      .from('conversations')
      .update({
        messages: [...messages, response],
      })
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1);

    if (updateError) {
      console.error('Error updating conversation:', updateError);
    }

    return applyCors(
      new Response(JSON.stringify({ message: response }), {
        headers: { 'Content-Type': 'application/json' },
      })
    );
  } catch (error: unknown) {
    console.error('Error in chat function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    return applyCors(
      new Response(
        JSON.stringify({
          error: 'Internal server error',
          details: errorMessage,
        }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    );
  }
});
