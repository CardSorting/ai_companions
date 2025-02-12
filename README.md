# AI Companion Web App

A React TypeScript web application featuring real-time chat with AI using Supabase Edge Functions and OpenRouter API.

## Features

- Real-time chat with AI using OpenRouter API
- Streaming responses for better user experience
- Authentication using Supabase
- Persistent chat history
- TypeScript support
- Tailwind CSS for styling
- Error handling and boundary
- Dependency injection pattern

## Prerequisites

- Node.js (v18 or later)
- Supabase account
- OpenRouter API key
- Deno (for Edge Functions)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Set up Supabase Edge Functions:
```bash
cd supabase/functions
# Create .env file for Edge Functions
cp .env.example .env
# Add your environment variables
```

4. Deploy Edge Functions:
```bash
supabase functions deploy
```

5. Run database migrations:
```bash
supabase db push
```

## Development

Start the development server:
```bash
npm run dev
```

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── Chat/
│   │   │   ├── ChatInterface.tsx
│   │   │   └── ChatPage.tsx
│   │   └── ErrorBoundary.tsx
│   ├── core/
│   │   ├── api/
│   │   ├── di/
│   │   └── interfaces/
│   ├── hooks/
│   │   ├── useChat.ts
│   │   └── useCurrentUser.ts
│   └── services/
│       ├── chat.ts
│       └── supabase.ts
├── supabase/
│   ├── functions/
│   │   ├── chat/
│   │   │   └── index.ts
│   │   └── shared/
│   └── migrations/
└── package.json
```

## Architecture

### Frontend

- React with TypeScript for type safety
- Custom hooks for state management
- Service layer for API interactions
- Dependency injection for better testability
- Error boundaries for graceful error handling

### Backend (Supabase Edge Functions)

- Deno runtime
- TypeScript support
- OpenRouter API integration
- Supabase authentication
- Real-time streaming support

### Database

- Supabase PostgreSQL
- Row Level Security (RLS) policies
- Conversations table for chat history

## Security

- JWT authentication
- Row Level Security
- Environment variables for sensitive data
- CORS configuration
- Rate limiting

## Deployment

1. Deploy frontend:
```bash
npm run build
```

2. Deploy Edge Functions:
```bash
supabase functions deploy
```

3. Run database migrations:
```bash
supabase db push
```

## Environment Variables

### Frontend (.env)
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Edge Functions (supabase/functions/.env)
```env
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
OPENROUTER_API_KEY=your_openrouter_api_key
SITE_URL=your_site_url
SITE_NAME=your_site_name
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT
