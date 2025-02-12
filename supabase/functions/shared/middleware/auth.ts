import { createClient, SupabaseClient } from '../../deps.ts';

interface AuthError {
  message: string;
  status: number;
}

export class AuthMiddleware {
  private supabase: SupabaseClient;

  constructor(supabaseUrl: string, supabaseKey: string) {
    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  async authenticate(req: Request): Promise<{ user: any; error: AuthError | null }> {
    try {
      const authHeader = req.headers.get('Authorization');

      if (!authHeader) {
        return {
          user: null,
          error: {
            message: 'Missing authorization header',
            status: 401,
          },
        };
      }

      const token = authHeader.replace('Bearer ', '');
      const { data: { user }, error } = await this.supabase.auth.getUser(token);

      if (error || !user) {
        return {
          user: null,
          error: {
            message: error?.message || 'Invalid token',
            status: 401,
          },
        };
      }

      return { user, error: null };
    } catch (error) {
      return {
        user: null,
        error: {
          message: 'Authentication failed',
          status: 500,
        },
      };
    }
  }

  async handleAuth(req: Request): Promise<Response | null> {
    const { user, error } = await this.authenticate(req);

    if (error) {
      return new Response(
        JSON.stringify({
          error: {
            message: error.message,
          },
        }),
        {
          status: error.status,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }

    // Attach the user to the request for downstream handlers
    (req as any).user = user;
    return null;
  }

  // Helper method to create an error response
  static createErrorResponse(message: string, status: number): Response {
    return new Response(
      JSON.stringify({
        error: {
          message,
        },
      }),
      {
        status,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}

// Factory function to create auth middleware
export const createAuthMiddleware = (
  supabaseUrl: string,
  supabaseKey: string
): AuthMiddleware => {
  return new AuthMiddleware(supabaseUrl, supabaseKey);
};
