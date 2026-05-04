# Design Brief

## Direction

Quantum Prediction Platform — a data-driven prediction intelligence hub with a deep space aesthetic, glowing confidence indicators, and quantum-inspired visual accents for live market predictions, analytics dashboards, and admin management.

## Tone

Retro-futuristic tech noir: bold, confident, mysterious, premium analytical — but approachable for non-technical users learning together.

## Differentiation

Glowing confidence indicators with quantum-inspired pulsing animations; every data point visually glows proportionally to its certainty score, creating an unforgettable visual language for prediction strength.

## Color Palette

| Token      | OKLCH           | Role                                    |
| ---------- | --------------- | --------------------------------------- |
| background | 0.08 0.01 255   | Deep space black with blue undertone    |
| foreground | 0.94 0.008 255  | Bright near-white for text              |
| card       | 0.12 0.015 255  | Elevated card surfaces                  |
| primary    | 0.72 0.22 190   | Cyan/electric glow (quantum & confidence) |
| accent     | 0.65 0.25 300   | Violet/magenta (uncertainty visualization) |
| muted      | 0.22 0.015 255  | Secondary text & disabled states        |
| success    | 0.62 0.2 150    | Emerald (high-confidence predictions)   |
| warning    | 0.75 0.18 85    | Amber/gold (medium-confidence caution)  |
| destructive | 0.55 0.22 25   | Red (failed predictions/losses)         |
| border     | 0.2 0.02 255    | Subtle structural edges                 |

## Typography

- Display: Space Grotesk — geometric, futuristic, technical confidence for headings and hero text
- Body: Plus Jakarta Sans — warm, modern, readable at all sizes for content and UI labels
- Mono: JetBrains Mono — data/code clarity for confidence scores and numerical metrics
- Scale: Hero `text-5xl md:text-7xl font-bold tracking-tight`; Section headings `text-3xl md:text-5xl font-bold tracking-tight`; Labels `text-sm font-semibold tracking-widest uppercase`; Body `text-base md:text-lg`

## Elevation & Depth

Layered card system with glowing box-shadow effects and subtle gradients; primary surfaces use inset glow accents and backdrop blur for depth; borders glow proportionally to confidence scores.

## Structural Zones

| Zone    | Background              | Border                           | Notes                                       |
| ------- | ----------------------- | -------------------------------- | ------------------------------------------- |
| Header  | `bg-card` + border-bottom | `border-border` with glow accent  | Logo, navigation, user menu                 |
| Sidebar | `bg-card` elevated       | `border-border` subtle           | Active state: glow-primary accent           |
| Content | `bg-background` base     | — or alternating `bg-card/40`    | Prediction cards, charts, data tables       |
| Charts  | `bg-muted/20` with grid  | Grid overlay in `border` token   | High contrast, cyan grid, animated           |
| Footer  | `bg-card/50` translucent | `border-t border-border`         | Metadata, copyright, low-contrast           |

## Spacing & Rhythm

Spacious layout (6rem section gaps, 1rem/1.5rem intra-card spacing) emphasizes data clarity; micro-spacing (0.25rem, 0.5rem) creates cohesion within dense metrics; alternate `bg-card` sections for rhythm in content lists.

## Component Patterns

- Buttons: `bg-primary text-primary-foreground rounded-md hover:glow-primary transition-smooth` — primary actions only; secondary actions in muted text with subtle hover
- Cards: `bg-card rounded-lg border border-border glow-primary/40 p-6` — elevated floating; alternating background for section grouping
- Badges: `inline-block px-2 py-1 rounded-sm text-sm font-semibold bg-muted/50 text-foreground` — low-visual-weight category labels
- Confidence Indicators: `text-base md:text-lg font-mono font-semibold` with `.confidence-high` (emerald), `.confidence-medium` (amber), or `.confidence-low` (red) — pulsing animation when active
- Data Points: Charts use chart color tokens (cyan, magenta, emerald, amber, coral); all animated with `.pulse-glow` on hover or update

## Motion

- Entrance: Cards fade-in and float-up on page load using `animate-float` over 600ms
- Hover: Confidence indicators pulse with `animate-pulse-glow`; buttons brighten and glow; data points highlight with increased saturation
- Decorative: Background grid subtle pan effect; confidence meters glow on data update; smooth transitions between states via `transition-smooth` (0.3s cubic-bezier)

## Constraints

- No arbitrary color values or hex literals — all colors via OKLCH CSS variables
- No garish or oversaturated neon glows — keep chroma <= 0.25 for visual restraint
- Mobile-responsive: 375px (card stacking, single-column), 768px (2-column grid), 1440px (full 3-column + sidebar)
- All text uses one of three fonts; no system fallbacks beyond serif/sans-serif/monospace
- Accessibility: AA+ contrast maintained; focus states use primary glow + ring, not color alone

## Signature Detail

Glowing confidence indicators scaled by prediction certainty (0–100%): a metric at 95% confidence renders a bright cyan glow with high saturation; 50% renders a muted glow; 0% is unglowing text. This creates an intuitive visual hierarchy where the user's eye is naturally drawn to the most confident predictions, all without relying on explicit icons or labels — just light and darkness.
