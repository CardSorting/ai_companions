# Supabase Edge Functions

This directory contains Edge Functions for handling AI chat interactions and authentication using Supabase and OpenRouter.

## Setup

1. Install Supabase CLI:
```bash
npm install -g supabase
```

2. Create a `.env` file in the functions directory with the following variables:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
OPENROUTER_API_KEY=your_openrouter_api_key
SITE_URL=your_site_url
SITE_NAME=your_site_name
```

3. Install Deno:
- macOS/Linux: `curl -fsSL https://deno.land/x/install/install.sh | sh`
- Windows: `iwr https://deno.land/x/install/install.ps1 -useb | iex`

## Development

1. Start the development server:
```bash
supabase functions serve
```

2. Test the functions locally:
```bash
curl -i --location --request POST 'http://localhost:54321/functions/v1/chat' \
  --header 'Authorization: Bearer your-jwt-token' \
  --header 'Content-Type: application/json' \
  --data-raw '{
    "messages": [
      {
        "role": "user",
        "content": "Hello!"
      }
    ]
  }'
```

## Deployment

1. Link your project (first time only):
```bash
supabase link --project-ref your-project-ref
```

2. Deploy the functions:
```bash
supabase functions deploy
```

## Function Details

### chat

Handles chat interactions with OpenRouter AI models. Supports both streaming and non-streaming responses.

#### Endpoints:

- POST `/chat`
  - Headers:
    - `Authorization: Bearer <jwt_token>`
    - `Content-Type: application/json`
  - Body:
    ```json
    {
      "messages": [
        {
          "role": "user",
          "content": "string"
        }
      ],
      "options": {
        "model": "string",
        "temperature": number,
        "max_tokens": number
      }
    }
    ```
  - Response:
    ```json
    {
      "message": {
        "role": "assistant",
        "content": "string"
      }
    }
    ```

## Security

- All functions require authentication via Supabase JWT
- Rate limiting is handled by Supabase
- Environment variables are securely managed through Supabase Secrets

## Error Handling

The functions implement comprehensive error handling:
- Invalid requests return 400
- Authentication failures return 401
- Server errors return 500 with details

## Database Schema

The functions interact with the following tables:

### conversations
```sql
create table conversations (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  messages jsonb not null default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add indexes
create index conversations_user_id_idx on conversations(user_id);
create index conversations_created_at_idx on conversations(created_at);
```

## CORS

CORS is configured to allow requests from your site origin. Update the CORS settings in `cors.ts` if needed.
