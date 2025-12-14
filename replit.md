# Speak JSON

## Overview

A developer tool that converts natural language prompts into structured JSON using AI. Users enter casual prompts and receive formatted JSON output with dynamically generated keys that capture the prompt's intent. The app uses a self-correcting AI agent that validates and refines its output.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Build Tool**: Vite with hot module replacement
- **Design Pattern**: Component-based architecture with page components in `client/src/pages/` and reusable UI in `client/src/components/`
- **Theme**: Premium deep dark mode with emerald accent (#0a0a0a background, #111 cards, emerald primary)
- **Typography**: Inter for UI text, JetBrains Mono for code
- **Syntax Highlighting**: react-syntax-highlighter with vscDarkPlus theme for JSON output
- **Animations**: framer-motion for debug panel transitions

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Structure**: RESTful endpoints under `/api/` prefix
- **Key Endpoint**: `POST /api/convert` - accepts natural language prompt, returns structured dictionary with debug info
- **Build Process**: esbuild for server bundling, Vite for client

### AI Integration (Hybrid Model Architecture)
- **Standard Mode**: OpenAI GPT-4o-mini for structured data dictionaries
- **Midjourney Mode**: Anthropic Claude (claude-sonnet-4-5) for creative image prompts
- **Pattern**: LangGraph StateGraph with self-correcting reflexion loop
- **Architecture**: Generator node creates JSON, Critic node validates and provides feedback
- **JSON Mode**: OpenAI uses `response_format: { type: "json_object" }`, Anthropic responses are parsed for JSON
- **Max Retries**: 3 attempts before returning best result
- **Configuration**: 
  - OpenAI: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`
  - Anthropic: `AI_INTEGRATIONS_ANTHROPIC_API_KEY`, `AI_INTEGRATIONS_ANTHROPIC_BASE_URL`

### LangGraph Implementation
The backend uses LangGraph to implement a self-correcting agent:
1. **Generator Node**: Creates/refines JSON structure from natural language
2. **Critic Node**: Validates output, provides constructive feedback
3. **Conditional Edge**: Loops back to Generator if not satisfactory (max 3 attempts)
4. **State Tracking**: Maintains attempt history for debugging

### Debug Mode
- Frontend toggle to enable debug mode
- Shows self-correction process including:
  - Total attempts count
  - Satisfactory status
  - Per-attempt output and critic feedback

### Metered Usage System
- **Free Limit**: 2 generations per IP address
- **Tracking**: In-memory Map keyed by IP (uses request-ip package)
- **402 Response**: Returns `{ error: "usage_limit_reached", message: "..." }` when limit exceeded
- **Frontend Handling**: Home.tsx catches 402 and opens PricingModal with upgrade message
- **Upgrade Flow**: PricingModal shows Founder's Pass ($4.99/month) with Stripe checkout

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts`
- **Current Storage**: In-memory storage for user data and guest usage tracking (`server/storage.ts`)
- **Database Ready**: Schema and migrations configured for PostgreSQL when provisioned

### Project Structure
```
client/           # React frontend
  src/
    components/   # UI components (Header, Footer, PromptInput, CodeOutput)
    pages/        # Page components (Home, Docs, not-found)
    lib/          # Utilities and query client
server/           # Express backend
  routes.ts       # API endpoints with LangGraph agent
  storage.ts      # Data access layer
shared/           # Shared types and schemas
  schema.ts       # Drizzle database schema
```

## External Dependencies

### AI Services
- **OpenAI API**: Used for Standard Data mode with GPT-4o-mini model. Uses Replit AI Integrations (no API key required, billed to Replit credits). Environment variables: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`.
- **Anthropic API**: Used for Midjourney Prompt mode with Claude claude-sonnet-4-5 model. Uses Replit AI Integrations (no API key required, billed to Replit credits). Environment variables: `AI_INTEGRATIONS_ANTHROPIC_API_KEY`, `AI_INTEGRATIONS_ANTHROPIC_BASE_URL`.

### Database
- **PostgreSQL**: Configured via `DATABASE_URL` environment variable. Drizzle ORM handles schema migrations.

### Key NPM Packages
- `@langchain/langgraph`: LangGraph for stateful agent workflows
- `@langchain/core`: Core LangChain utilities
- `openai`: OpenAI API client with JSON mode support
- `drizzle-orm` / `drizzle-kit`: Database ORM and migration tooling
- `@tanstack/react-query`: Async state management
- `@radix-ui/*`: Headless UI primitives for shadcn/ui
- `express`: HTTP server framework
- `wouter`: Client-side routing

## API Response Format

```json
{
  "structured": { ... },
  "debug": {
    "total_attempts": 1,
    "is_satisfactory": true,
    "attempts": [
      {
        "attempt": 1,
        "output": "{ ... }",
        "feedback": "The dictionary is satisfactory..."
      }
    ]
  }
}
```
