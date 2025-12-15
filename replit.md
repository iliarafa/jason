# AI Media Prompt Generator

## Overview

A tool that transforms natural language descriptions into structured JSON payloads for AI image generators (SDXL, Midjourney, DALL-E 3, ComfyUI). Users describe their image concept and receive model-specific parameters with intelligent inference (e.g., "vertical for TikTok" becomes 9:16 aspect ratio). The app uses a self-correcting AI agent that validates and refines its output.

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
- **Typography**: Inter for UI text, JetBrains Mono for code/output
- **Editable Output**: Textarea-based output that users can freely edit like a notebook
- **Animations**: framer-motion for debug panel transitions

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Structure**: RESTful endpoints under `/api/` prefix
- **Key Endpoint**: `POST /api/convert` - accepts prompt and model, returns structured JSON with debug info
- **Build Process**: esbuild for server bundling, Vite for client

### AI Integration (Model-Specific Prompts)
- **AI Provider**: Anthropic Claude (claude-sonnet-4-5) for all models
- **Supported Models**: sdxl, midjourney, dalle3, comfyui
- **Model-Specific System Prompts**: Each model has a dedicated system prompt with:
  - SDXL: prompt (comma-separated tags), negative_prompt (auto-injected quality filters), width/height (optimal resolution buckets), steps, cfg_scale, seed, sampler_name
  - Midjourney: prompt, parameters (ar, v, q, s, c)
  - DALL-E 3: model, prompt (natural language paragraph), size, quality, style, n (no negative_prompt - converts exclusions to positive phrasing)
  - ComfyUI: positive_prompt (with weighting syntax), negative_prompt (with embeddings), KSampler_Settings (sampler_name, scheduler, steps, cfg, denoise), latent_image
- **Intelligent Inference**: Phrases like "vertical", "TikTok", "cinematic" auto-map to aspect ratios
- **Pattern**: LangGraph StateGraph with self-correcting reflexion loop
- **Max Retries**: 3 attempts before returning best result

### LangGraph Implementation
The backend uses LangGraph to implement a self-correcting agent:
1. **Generator Node**: Creates/refines JSON structure using model-specific system prompt
2. **Critic Node**: Validates output for schema compliance and quality
3. **Conditional Edge**: Loops back to Generator if not satisfactory (max 3 attempts)
4. **State Tracking**: Maintains attempt history for debugging

### Debug Mode
- Frontend toggle to enable debug mode ("Show Internals")
- Shows self-correction process including:
  - Total attempts count
  - Satisfactory status
  - Per-attempt output and critic feedback

### View Mode Toggle & Editable Output
- **View Mode Toggle**: For Midjourney, toggle between Command view (plain text) and JSON view
- **Command Format**: `prompt text --ar 16:9 --v 6.1` (no `/imagine prompt:` prefix)
- **Auto-Switch**: Midjourney defaults to Command view, other models default to JSON view
- **Editable Output**: Output area is fully editable like a notebook - users can modify JSON, add keys/values, tweak parameters
- **Copy Button**: Copies whatever is currently displayed in the editor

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
    pages/        # Page components (Home, Documentation, not-found)
    lib/          # Utilities and query client
server/           # Express backend
  routes.ts       # API endpoints with LangGraph agent and model-specific prompts
  storage.ts      # Data access layer
shared/           # Shared types and schemas
  schema.ts       # Drizzle database schema
```

## External Dependencies

### AI Services
- **Anthropic API**: Used for all models with Claude claude-sonnet-4-5. Uses Replit AI Integrations (no API key required, billed to Replit credits). Environment variables: `AI_INTEGRATIONS_ANTHROPIC_API_KEY`, `AI_INTEGRATIONS_ANTHROPIC_BASE_URL`.

### Database
- **PostgreSQL**: Configured via `DATABASE_URL` environment variable. Drizzle ORM handles schema migrations.

### Key NPM Packages
- `@langchain/langgraph`: LangGraph for stateful agent workflows
- `@langchain/core`: Core LangChain utilities
- `@anthropic-ai/sdk`: Anthropic Claude API client
- `drizzle-orm` / `drizzle-kit`: Database ORM and migration tooling
- `@tanstack/react-query`: Async state management
- `@radix-ui/*`: Headless UI primitives for shadcn/ui
- `express`: HTTP server framework
- `wouter`: Client-side routing

## API Response Format

```json
{
  "structured": { ... },
  "model": "sdxl",
  "debug": {
    "total_attempts": 1,
    "is_satisfactory": true,
    "attempts": [
      {
        "attempt": 1,
        "output": "{ ... }",
        "feedback": "The payload is satisfactory..."
      }
    ]
  }
}
```
