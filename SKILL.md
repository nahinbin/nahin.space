---
name: portfolio-design
description: Use when building or editing UI, animations, or the three.js scene on Nahin's portfolio site. Enforces the minimal dark design system.
---

# Design rules
- Colors: bg #0A0B10, surface #11131A, text #EAE6DF, muted #8B8D98, accent #C8213B, depth #2A0B14
- Red accent only for the racing line, hovers, arrows, selection. Never big fills.
- No neon, no heavy bloom, no bouncy animations
- Fonts: Geist (body), Instrument Serif italic (one accent word per heading), JetBrains Mono (labels)
- Motion: ease-out, 0.6-0.9s, reveal once on scroll
- Big spacing, max width 1200px

# Three.js rules
- dynamic import ssr:false, dpr [1, 1.5]
- pause when offscreen
- respect prefers-reduced-motion
- lighter scene on mobile

# Before finishing any task
- Check mobile (375px)
- Check reduced-motion
- No new dependencies without asking