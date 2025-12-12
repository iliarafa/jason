# Design Guidelines: Prompt-to-Dictionary Converter

## Design Approach
**System-Based Approach**: Linear-inspired developer tool aesthetic
- Clean, focused interface prioritizing functionality
- Code-centric design with excellent readability
- Minimal visual noise to maintain developer focus

## Core Design Elements

### A. Typography
**Font Families:**
- Interface Text: Inter or SF Pro Display (clean, modern sans-serif via Google Fonts)
- Code Display: JetBrains Mono or Fira Code (monospace with ligatures via Google Fonts)

**Hierarchy:**
- Page Title: text-2xl font-semibold
- Section Headers: text-lg font-medium
- Body Text: text-base
- Helper Text: text-sm text-gray-600
- Code Output: text-sm font-mono

### B. Layout System
**Spacing Primitives:** Tailwind units of 2, 4, 6, and 8 (p-4, m-6, gap-8, etc.)

**Container Structure:**
- Max-width wrapper: max-w-6xl mx-auto
- Vertical padding: py-8 to py-12
- Component spacing: gap-6 between major sections
- Internal padding: p-4 to p-6 for cards/containers

**Grid System:**
- Single column on mobile (full width)
- Two-column split on desktop (lg:grid-cols-2) for input/output
- Equal column widths for balanced visual weight

### C. Component Library

**Header:**
- Simple top bar with app name/logo (text-xl font-semibold)
- Minimal height (h-16), subtle bottom border
- Contains app title and optional GitHub link icon

**Input Section:**
- Large textarea (min-h-64) with monospace font
- Placeholder text guiding users: "Enter your natural language prompt..."
- Character counter below textarea (text-sm)
- Primary action button: "Convert to Dictionary" (full width on mobile, auto width on desktop)
- Clear/reset button secondary style

**Example Prompts:**
- Collapsible section above input with 3-4 pre-written examples
- Each example as a clickable card (cursor-pointer, hover state)
- Format: Small code snippet preview with "Try this" indicator

**Output Section:**
- Code block container with syntax highlighting (use Prism.js or highlight.js via CDN)
- Pre-formatted text with preserved whitespace
- Background distinguishes from input (subtle contrast)
- "Copy to Clipboard" button positioned top-right of code block
- Success indicator after copy (checkmark icon, brief animation)

**Status/Loading States:**
- Inline spinner during API call
- Disabled state for convert button while processing
- Error messages displayed below input with icon

**Footer:**
- Minimal: "Powered by Anthropic Claude" attribution
- Centered, text-sm, subtle styling

### D. Interaction Patterns

**Primary Flow:**
1. User enters or selects example prompt
2. Click convert button
3. Loading state appears
4. Output displays with smooth fade-in
5. Copy button becomes available

**Micro-interactions:**
- Button hover states (subtle scale or brightness shift)
- Textarea focus ring (2px border)
- Copy button success state (icon swap, brief color change)
- Example card hover (subtle background change)

**Responsive Behavior:**
- Mobile: Stacked layout, input above output
- Tablet/Desktop: Side-by-side input/output for comparison
- Breakpoint: lg (1024px)

### E. Accessibility
- All interactive elements keyboard accessible
- Focus indicators on all inputs/buttons (ring-2 ring-offset-2)
- ARIA labels for icon-only buttons
- Semantic HTML structure (main, section, article tags)
- Sufficient contrast ratios for all text
- Label associations for all form inputs

## Images
**No images required** - This is a pure utility application focused on text/code transformation. Visual simplicity maintains focus on functionality.

## Key Principles
1. **Code First**: Output is the hero - make it beautifully readable
2. **Immediate Clarity**: User should understand the tool instantly
3. **Zero Friction**: Minimal steps from input to usable output
4. **Developer Familiarity**: Use patterns developers recognize (VS Code, GitHub)
5. **Performance**: Fast, responsive, no unnecessary animations