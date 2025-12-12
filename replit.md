# Prompt to Dict

## Overview

A developer tool that converts natural language prompts into structured Python dictionaries using AI. Users enter casual prompts and receive formatted JSON output with fields for identity, task, objective, specifications, and response format. This helps improve clarity and consistency when working with AI systems.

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

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Structure**: RESTful endpoints under `/api/` prefix
- **Key Endpoint**: `POST /api/convert` - accepts natural language prompt, returns structured dictionary
- **Build Process**: esbuild for server bundling, Vite for client

### AI Integration
- **Provider**: Anthropic Claude (claude-sonnet-4-5 model)
- **Pattern**: Server-side API calls with structured system prompts
- **Configuration**: Environment variables for API key and base URL (`AI_INTEGRATIONS_ANTHROPIC_API_KEY`, `AI_INTEGRATIONS_ANTHROPIC_BASE_URL`)

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts`
- **Current Storage**: In-memory storage for user data (`server/storage.ts`)
- **Database Ready**: Schema and migrations configured for PostgreSQL when provisioned

### Project Structure
```
client/           # React frontend
  src/
    components/   # UI components (Header, Footer, PromptInput, CodeOutput)
    pages/        # Page components (Home, not-found)
    lib/          # Utilities and query client
server/           # Express backend
  routes.ts       # API endpoints
  storage.ts      # Data access layer
shared/           # Shared types and schemas
  schema.ts       # Drizzle database schema
```

## External Dependencies

### AI Services
- **Anthropic Claude API**: Primary AI provider for prompt conversion. Requires `AI_INTEGRATIONS_ANTHROPIC_API_KEY` and `AI_INTEGRATIONS_ANTHROPIC_BASE_URL` environment variables.

### Database
- **PostgreSQL**: Configured via `DATABASE_URL` environment variable. Drizzle ORM handles schema migrations.

### Key NPM Packages
- `@anthropic-ai/sdk`: Anthropic API client
- `drizzle-orm` / `drizzle-kit`: Database ORM and migration tooling
- `@tanstack/react-query`: Async state management
- `@radix-ui/*`: Headless UI primitives for shadcn/ui
- `express`: HTTP server framework
- `wouter`: Client-side routing