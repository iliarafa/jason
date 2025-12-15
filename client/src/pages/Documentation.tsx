import { Link } from "wouter";
import { ArrowLeft, Sparkles, AlertTriangle, Workflow, Layers, Braces, CheckCircle, Globe, Image } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Documentation() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-background">
      <Header />
      <main className="flex-1 py-12">
        <div className="max-w-4xl mx-auto px-6">
          <div className="mb-6">
            <Link href="/app">
              <Button variant="ghost" className="gap-2" data-testid="link-back-home">
                <ArrowLeft className="w-4 h-4" />
                Back to Generator
              </Button>
            </Link>
          </div>

          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold tracking-tight mb-3" data-testid="text-page-title">
              AI Media Prompt Generator
            </h1>
            <p className="text-gray-500 dark:text-muted-foreground text-lg" data-testid="text-subtitle">
              Transform natural language into structured prompts for AI image generators.
            </p>
          </div>

          <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-[#7be382]" />
              <h2 className="text-xl font-semibold">Why Structure Matters</h2>
            </div>
            <div className="bg-white dark:bg-card rounded-xl shadow-sm p-8">
              <p className="text-gray-600 dark:text-muted-foreground leading-relaxed mb-4" data-testid="text-problem-1">
                AI image generators like SDXL, Midjourney, DALL-E 3, and ComfyUI each have unique parameters and prompt structures. Getting these right can mean the difference between a mediocre result and stunning artwork.
              </p>
              <p className="text-gray-600 dark:text-muted-foreground leading-relaxed" data-testid="text-problem-2">
                Our tool intelligently infers aspect ratios from phrases like "vertical for TikTok", quality settings from "8K resolution", and model-specific parameters from your natural language description. No more memorizing parameter syntax.
              </p>
            </div>
          </section>

          <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Workflow className="w-5 h-5 text-[#7be382]" />
              <h2 className="text-xl font-semibold">The Workflow</h2>
            </div>
            <div className="bg-white dark:bg-card rounded-xl shadow-sm p-8">
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm bg-[#7be382] text-white">1</div>
                  <div>
                    <h3 className="font-semibold mb-1">Describe Your Vision</h3>
                    <p className="text-gray-600 dark:text-muted-foreground">Write a natural language description of the image you want to create.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm bg-[#7be382] text-white">2</div>
                  <div>
                    <h3 className="font-semibold mb-1">AI-Powered Parameter Inference</h3>
                    <p className="text-gray-600 dark:text-muted-foreground">Our engine detects intent and intelligently maps phrases like "cinematic" to widescreen aspect ratios and "highly detailed" to higher step counts.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm bg-[#7be382] text-white">3</div>
                  <div>
                    <h3 className="font-semibold mb-1">Ready-to-Use Output</h3>
                    <p className="text-gray-600 dark:text-muted-foreground">Get a complete JSON payload or formatted command ready to paste into your AI tool of choice.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Layers className="w-5 h-5 text-[#7be382]" />
              <h2 className="text-xl font-semibold">Supported Models</h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-card rounded-xl shadow-sm p-6 h-full">
                <div className="flex items-center gap-2 mb-3">
                  <Image className="w-5 h-5 text-[#7be382]" />
                  <h3 className="font-semibold">Stable Diffusion XL</h3>
                </div>
                <p className="text-gray-600 dark:text-muted-foreground mb-4">Comma-separated tags with quality boosters, auto-injected negatives, and optimal resolution buckets.</p>
                <div className="bg-gray-100 dark:bg-muted rounded-lg p-4 font-mono text-xs overflow-x-auto whitespace-pre">
{`{
  "prompt": "cyberpunk street...",
  "negative_prompt": "text, watermark...",
  "width": 768, "height": 1344,
  "steps": 30, "cfg_scale": 7,
  "sampler_name": "DPM++ 2M Karras"
}`}
                </div>
              </div>
              <div className="bg-white dark:bg-card rounded-xl shadow-sm p-6 h-full">
                <div className="flex items-center gap-2 mb-3">
                  <Image className="w-5 h-5 text-[#7be382]" />
                  <h3 className="font-semibold">Midjourney</h3>
                </div>
                <p className="text-gray-600 dark:text-muted-foreground mb-4">
                  Generate prompts with parameters. Toggle between Command and JSON view.
                </p>
                <div className="bg-gray-100 dark:bg-muted rounded-lg p-4 font-mono text-xs overflow-x-auto whitespace-pre">
{`wizard portrait... --ar 16:9 --v 6.1 --q 2 --s 150`}
                </div>
              </div>
              <div className="bg-white dark:bg-card rounded-xl shadow-sm p-6 h-full">
                <div className="flex items-center gap-2 mb-3">
                  <Image className="w-5 h-5 text-[#7be382]" />
                  <h3 className="font-semibold">DALL-E 3</h3>
                </div>
                <p className="text-gray-600 dark:text-muted-foreground mb-4">OpenAI API-ready payloads with size, quality, and style settings.</p>
                <div className="bg-gray-100 dark:bg-muted rounded-lg p-4 font-mono text-xs overflow-x-auto whitespace-pre">
{`{
  "prompt": "Japanese garden...",
  "size": "1024x1792",
  "quality": "hd",
  "style": "natural"
}`}
                </div>
              </div>
              <div className="bg-white dark:bg-card rounded-xl shadow-sm p-6 h-full">
                <div className="flex items-center gap-2 mb-3">
                  <Image className="w-5 h-5 text-[#7be382]" />
                  <h3 className="font-semibold">ComfyUI</h3>
                </div>
                <p className="text-gray-600 dark:text-muted-foreground mb-4">
                  Parameter manifest with weighting syntax, embeddings, and KSampler settings.
                </p>
                <div className="bg-gray-100 dark:bg-muted rounded-lg p-4 font-mono text-xs overflow-x-auto whitespace-pre">
{`{
  "positive_prompt": "(castle:1.2)...",
  "negative_prompt": "embedding:...",
  "KSampler_Settings": { ... },
  "latent_image": { ... }
}`}
                </div>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Braces className="w-5 h-5 text-[#7be382]" />
              <h2 className="text-xl font-semibold">Intelligent Features</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-card rounded-lg shadow-sm p-6">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-[#7be382]" />
                  <h3 className="font-semibold">Smart Inference</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-muted-foreground">
                  "Vertical for TikTok" becomes 9:16 aspect ratio automatically.
                </p>
              </div>
              <div className="bg-white dark:bg-card rounded-lg shadow-sm p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Braces className="w-4 h-4 text-[#7be382]" />
                  <h3 className="font-semibold">Self-Correcting</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-muted-foreground">
                  AI critic validates and refines output for quality.
                </p>
              </div>
              <div className="bg-white dark:bg-card rounded-lg shadow-sm p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Globe className="w-4 h-4 text-[#7be382]" />
                  <h3 className="font-semibold">Editable Output</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-muted-foreground">
                  Edit output like a notebook. Add keys, tweak values, copy when ready.
                </p>
              </div>
            </div>
          </section>

          <div className="text-center mt-12">
            <Link href="/app">
              <Button 
                size="lg" 
                className="px-10 py-6 text-lg gap-2 bg-[#7be382] hover:bg-[#6bd372] text-white" 
                data-testid="button-start-generating"
              >
                <Sparkles className="w-5 h-5" />
                Start Generating Prompts
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
