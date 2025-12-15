# Speak JSON - AI Media Prompt Generator

Transform natural language descriptions into structured JSON payloads for AI image generators. Simply describe your vision, and get ready-to-use prompts for SDXL, Midjourney, DALL-E 3, and ComfyUI.

## Features

- **Natural Language Input** - Describe your image in plain English
- **Smart Inference** - "Vertical for TikTok" becomes 9:16 aspect ratio automatically
- **Self-Correcting AI** - Built-in critic validates and refines output
- **Editable Output** - Modify generated JSON like a notebook before copying
- **Model-Specific Optimization** - Each model gets tailored prompt syntax and parameters

## Supported Models

### Stable Diffusion XL
- Comma-separated tags with quality boosters
- Auto-injected negative prompts with quality filters
- Optimal resolution buckets (1024x1024, 1344x768, 768x1344, etc.)
- Default sampler: DPM++ 2M Karras

```json
{
  "prompt": "cyberpunk street, neon lights, highly detailed, masterpiece",
  "negative_prompt": "text, watermark, low quality, blurry...",
  "width": 768,
  "height": 1344,
  "steps": 30,
  "cfg_scale": 7,
  "seed": -1,
  "sampler_name": "DPM++ 2M Karras"
}
```

### Midjourney
- Artistic prompts with parameter objects
- Toggle between Command view and JSON view
- Supports ar, v, q, s, c parameters

```
wizard portrait, mystical, dramatic lighting --ar 16:9 --v 6.1 --q 2 --s 150
```

### DALL-E 3
- Natural language paragraphs (not comma-separated)
- No negative prompts - exclusions rewritten positively
- OpenAI API-ready payload format

```json
{
  "model": "dall-e-3",
  "prompt": "A breathtaking cyberpunk cityscape at night...",
  "size": "1024x1792",
  "quality": "hd",
  "style": "vivid",
  "n": 1
}
```

### ComfyUI
- Weighting syntax: `(keyword:1.2)` for emphasis
- Embedding injection: `embedding:EasyNegative, embedding:BadDream`
- Split sampler/scheduler fields
- Parameter manifest format for node-based workflows

```json
{
  "positive_prompt": "(dramatic lighting:1.3), castle on cliff...",
  "negative_prompt": "embedding:EasyNegative, embedding:BadDream, text, watermark...",
  "KSampler_Settings": {
    "seed": -1,
    "steps": 30,
    "cfg": 8.0,
    "sampler_name": "dpmpp_2m",
    "scheduler": "karras",
    "denoise": 1.0
  },
  "latent_image": {
    "width": 1344,
    "height": 768,
    "batch_size": 1
  }
}
```

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Node.js, Express
- **AI**: Anthropic Claude (claude-sonnet-4-5)
- **Architecture**: LangGraph StateGraph with self-correcting reflexion loop

## How It Works

1. **Describe Your Vision** - Write what you want to create in natural language
2. **Select Target Model** - Choose SDXL, Midjourney, DALL-E 3, or ComfyUI
3. **AI Generates Payload** - Claude creates a model-specific structured prompt
4. **Self-Correction** - Built-in critic validates and refines the output (up to 3 attempts)
5. **Edit & Copy** - Modify the output if needed, then copy to your AI tool

## Intelligent Inference Examples

| Input Phrase | Inferred Setting |
|--------------|------------------|
| "vertical for TikTok" | 9:16 aspect ratio (768x1344) |
| "cinematic widescreen" | 16:9 aspect ratio (1344x768) |
| "highly detailed 8K" | Increased steps (40+) |
| "anime style" | Midjourney: v: "niji 6" |
| "photorealistic" | DALL-E: style: "natural" |
| "emphasize the lighting" | ComfyUI: (cinematic lighting:1.3) |

## Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/speak-json.git
cd speak-json

# Install dependencies
npm install

# Set up environment variables
# Requires Anthropic API key or Replit AI Integrations

# Run development server
npm run dev
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `AI_INTEGRATIONS_ANTHROPIC_API_KEY` | Anthropic API key |
| `AI_INTEGRATIONS_ANTHROPIC_BASE_URL` | Anthropic API base URL |
| `DATABASE_URL` | PostgreSQL connection string (optional) |
| `SESSION_SECRET` | Session encryption secret |

## API Endpoints

### POST /api/convert

Convert natural language to structured prompt.

**Request:**
```json
{
  "prompt": "A cyberpunk street at night, vertical for TikTok",
  "model": "sdxl"
}
```

**Response:**
```json
{
  "structured": { ... },
  "model": "sdxl",
  "debug": {
    "total_attempts": 1,
    "is_satisfactory": true,
    "attempts": [...]
  }
}
```

## Debug Mode

Enable "Show Internals" to see the self-correction process:
- Total attempts count
- Satisfactory status
- Per-attempt output and critic feedback

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.
