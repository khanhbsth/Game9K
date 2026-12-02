# GAME9K Furrow Design System

GAME9K adapts the Furrow theme from [khanhlx6/hallmark-designai](https://github.com/khanhlx6/hallmark-designai/tree/main/site/themes/furrow) for its Vietnamese-first education and game-discovery product.

## Source files reviewed

- `tokens.css`: warm paper/ink palette, tangerine accent, green status color, Red Hat typography, spacing and radii.
- `base.css`: accessible focus, responsive gutters, reduced-motion handling and readable text defaults.
- `style.css`: three-part ruled navigation, field-record/map motif, paper sheets, notebook grid, chips and button treatments.

The source theme's sample farm, sample records, demo map canvas and signup flow are not copied into GAME9K. Only the visual language and reusable design principles are adapted.

## GAME9K tokens

- Paper: warm off-white `oklch(96% 0.011 85)`; sheet: near-white `oklch(99.5% 0.005 85)`.
- Ink: warm near-black `oklch(18% 0.006 60)`; secondary ink and muted text use the source's warm neutral scale.
- Accent: tangerine `oklch(70% 0.19 40)`; green is reserved for positive/safe states.
- Type: Red Hat Display for headings, Red Hat Text for interface/body, Red Hat Mono for identifiers and compact metadata. The Next.js font configuration requests Latin and Latin-ext subsets; verify Vietnamese glyph coverage in the deployed files.
- Layout: 1440px maximum container, responsive 16–64px gutters, ruled separators, 10px sheet corners, restrained shadows and 8px base spacing.
- Interaction: visible 2px focus ring, reduced-motion support, clear hover/disabled states and high-contrast Admin sidebar navigation.

## Application coverage

The shared tokens and component styles apply to Home, Login, Catalog, Game Detail, Play Readiness, Passport, Launchpad, Creator Studio and Admin CMS. The shared site header carries the primary navigation (Khám phá, Passport, Launchpad, Creator Studio, Admin) on every public page; Admin CMS keeps its own sidebar. Existing routes, API calls, authentication, review/publish permissions, launch readiness restrictions and funding hard-locks remain unchanged.

## QA notes

Review desktop and mobile layouts, Vietnamese diacritics/stacking, keyboard focus, reduced motion, and Admin sidebar contrast on the Vercel Preview before merge.
