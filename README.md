# N3:5 Wellbeing Intelligence

Project: N3:5 — a fresh, premium personal wellbeing intelligence application.

IMPORTANT PRODUCT DECISION:
This is a NEW project. Do not import, clone, or reproduce the architecture of the previous N3:5 project. Do not connect to its Supabase database or copy its existing UI. We are starting with a clean frontend foundation because the previous project's repeated redesigns did not achieve the intended visual quality.

PRODUCT VISION:
N3:5 is a Personal Wellbeing Intelligence System, not a generic AI therapist or a generic mental-health dashboard. It helps a person understand their emotional and behavioural patterns, discover what genuinely helps them, and build healthier daily routines over time.

The product has four connected capabilities:
1. AI Companion: thoughtful, emotionally intelligent text and future voice conversations. It should not blindly agree, repeat generic reassurance, or pretend to diagnose.
2. Personal Wellbeing Intelligence: builds a user-controlled understanding of experiences, functional impact, context/triggers, behavioural patterns, emotional patterns, strengths, intervention responses, and goals/preferences. Clearly distinguish user-confirmed facts from AI hypotheses.
3. Adaptive Habits & Lifestyle: turns useful insights into realistic exercises, routines, focus support, time management, emotional regulation and ADHD-friendly task breakdown.
4. Safety & Privacy: consent, user control, clear boundaries, crisis-aware escalation and no diagnosis claims. No employer access to private conversations.

TARGET:
B2C personal wellbeing product first. Keep architecture extensible for a later separate B2B organisation offering, but do not build B2B screens now.

TASK FOR THIS FIRST BUILD:
Build a polished, complete, navigable FRONTEND PROTOTYPE ONLY. Do not implement authentication, database, Supabase, AI API calls, subscriptions, or backend persistence yet. Use clearly labelled local demo data and local interaction state only. We will approve the visual system and all screens before connecting services.

SCREENS / ROUTES:
1. Home dashboard
2. AI Companion
3. My Wellbeing profile
4. Insights
5. Daily Habits & Interventions
6. Progress
7. Settings / Privacy

DESIGN DIRECTION:
Premium, serene, editorial, warm, modern and emotionally welcoming. Warm ivory/cream canvas, muted sage green, restrained lavender and powder-blue accents, elegant dark charcoal/navy typography, generous whitespace, beautifully proportioned cards, subtle hairline borders, soft shadows, refined radii, delicate botanical/sunrise visual motifs, tasteful charts and polished micro-interactions. Avoid generic SaaS dashboard styling, loud gradients, neon colours, childish illustrations, clutter, and excessive metrics. The result should feel like a thoughtfully art-directed premium consumer product.

HOME:
A beautifully composed dashboard with a personalised greeting, an inviting AI reflection composer with prompt chips, a wellbeing overview visual, mood check-in, one thoughtful insight card, a calm daily action checklist, and a privacy reminder. Establish a strong visual hierarchy and carefully balanced two-column desktop composition.

MY WELLBEING:
An elegant editable profile with eight dimensions: Experiences; Functional Impact; Context & Triggers; Behavioural Patterns; Emotional Patterns; Personal Strengths; Intervention Response; Goals & Preferences. Use clear sections, progress/coverage indicators without diagnostic scores, and distinguish confirmed user statements from AI hypotheses.

INSIGHTS:
A premium insights workspace with emerging themes, timelines, possible triggers and contextual relationships. Use sample content explicitly marked as demo. Show confidence/provenance and allow the user to correct or dismiss a hypothesis. Never imply causation or diagnosis.

DAILY HABITS:
A calm adaptive action centre with recommended exercises, grounding, breathing, emotional regulation, focus sessions, ADHD-friendly task breakdown, routine planning and daily priorities. Make it feel supportive rather than gamified or punitive.

PROGRESS:
A clear personal progress view with mood and energy trends (demo-labelled), habit consistency, goals, milestones and intervention reflections. Avoid clinical scores and unsupported claims.

AI COMPANION:
A distinctive, polished conversation interface that feels like a personal reflective space rather than a standard support chatbot. Include message history, prompt suggestions, composer, voice affordance (clearly marked preview/not connected), and a visible safety/help entry.

SETTINGS:
Privacy, consent, memory controls, data export/delete placeholders, preferences and account section, all clearly marked as prototype where not functional.

INTERACTION REQUIREMENTS:
All navigation must work. Buttons, tabs, chips, filters, profile edit affordances, check-in controls, habit completion and insight feedback should have realistic local interactions. No dead buttons. Use local demo state only.

TECHNICAL REQUIREMENTS:
Use the default Lovable stack, TypeScript, reusable React components, responsive layouts and accessible controls. Create a coherent design token system and shared shell. Avoid unnecessary dependencies. Build for desktop first at 1440px, then tablet 768px and mobile 390px. Ensure visual consistency across routes.

QUALITY BAR:
Do not produce a generic template with different headings. Art-direct each screen with its own composition while maintaining a unified visual identity. Use considered typography, spacing, card proportions, chart styling, subtle iconography and high-quality empty states. The frontend must feel like a finished premium product prototype.

FIRST RESPONSE:
Before implementing all screens, briefly outline the proposed page architecture and design system. Then build the frontend prototype. Do not connect backend services or make claims that demo content is real user data.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a5d57a0b-a399-4f8c-ba0e-c9319d1cc555).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
