interface Config {
  supabase: {
    url: string;
    serviceKey: string;
  };
  openRouter: {
    apiKey: string;
  };
  site: {
    url: string;
    name: string;
  };
}

function requireEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config: Config = {
  supabase: {
    url: requireEnv('SUPABASE_URL'),
    serviceKey: requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
  },
  openRouter: {
    apiKey: requireEnv('OPENROUTER_API_KEY'),
  },
  site: {
    url: Deno.env.get('SITE_URL') ?? 'http://localhost:3000',
    name: Deno.env.get('SITE_NAME') ?? 'AI Companion',
  },
};
