---
name: NovaFlow
colors:
  surface: '#081425'
  surface-dim: '#081425'
  surface-bright: '#2f3a4c'
  surface-container-lowest: '#040e1f'
  surface-container-low: '#111c2d'
  surface-container: '#152031'
  surface-container-high: '#1f2a3c'
  surface-container-highest: '#2a3548'
  on-surface: '#d8e3fb'
  on-surface-variant: '#c7c4d7'
  inverse-surface: '#d8e3fb'
  inverse-on-surface: '#263143'
  outline: '#908fa0'
  outline-variant: '#464554'
  surface-tint: '#c0c1ff'
  primary: '#c0c1ff'
  on-primary: '#1000a9'
  primary-container: '#8083ff'
  on-primary-container: '#0d0096'
  inverse-primary: '#494bd6'
  secondary: '#d3bbff'
  on-secondary: '#3f0689'
  secondary-container: '#592da2'
  on-secondary-container: '#c8aaff'
  tertiary: '#4cd7f6'
  on-tertiary: '#003640'
  tertiary-container: '#009eb9'
  on-tertiary-container: '#002f38'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e1e0ff'
  primary-fixed-dim: '#c0c1ff'
  on-primary-fixed: '#07006c'
  on-primary-fixed-variant: '#2f2ebe'
  secondary-fixed: '#ebdcff'
  secondary-fixed-dim: '#d3bbff'
  on-secondary-fixed: '#260059'
  on-secondary-fixed-variant: '#572ba0'
  tertiary-fixed: '#acedff'
  tertiary-fixed-dim: '#4cd7f6'
  on-tertiary-fixed: '#001f26'
  on-tertiary-fixed-variant: '#004e5c'
  background: '#081425'
  on-background: '#d8e3fb'
  surface-variant: '#2a3548'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  title-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-mono:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-caps:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.08em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  container-padding: 20px
  stack-gap: 16px
  element-gap: 12px
  grid-columns: '4'
  grid-gutter: 16px
---

## Brand & Style
The design system is anchored in the concept of "Calm Productivity"—a philosophy that replaces the anxiety of a never-ending task list with the focused serenity of a high-performance workspace. Designed primarily for mobile-first AI interactions, the aesthetic balances the precision of developer tools with the elegance of premium consumer hardware.

The design style is a hybrid of **Modern Corporate** and **Glassmorphism**. It utilizes deep, atmospheric backgrounds to create a sense of infinite space, while "Floating Glass" containers define the interactive zones. The goal is to evoke an emotional response of being "in the flow": focused, empowered, and mentally clear. The interface should feel like a sophisticated instrument—unobtrusive when silent, but incredibly powerful when engaged.

## Colors
The palette is engineered for deep focus, prioritizing a Dark Mode experience that reduces eye strain during long sessions. 

- **Primary & Secondary:** Electric Indigo and Deep Purple form the core of the brand identity, used for primary actions and brand-heavy moments like AI generation states.
- **Accents:** Cyan is used for data visualization and "active" status, while Soft Green and Amber provide semantic feedback for completion and priority.
- **Neutrals:** The "Graphite" and "Frost White" combination ensures high contrast (WCAG 2.1 AA) for all text elements. Slate Gray is reserved for non-essential UI meta-data and inactive states.
- **Surface Strategy:** Backgrounds utilize Midnight Blue, while interactive panels use varying opacities of Graphite to create layered depth.

## Typography
The typography system uses **Inter** for all UI and prose elements to ensure maximum legibility and a modern, neutral tone. To satisfy the need for technical precision in data-heavy views, **JetBrains Mono** (or a similar high-quality monospaced font) is introduced for timestamps, habit streaks, and AI-generated code snippets.

Tighten letter-spacing on larger headlines to maintain a premium "Apple-esque" feel. Ensure that all body text maintains at least a 1.5x line-height ratio to preserve the "Calm" aspect of the brand narrative.

## Layout & Spacing
The layout follows a strict 4px soft grid. For Android-first design, the primary container utilizes a 4-column fluid grid for mobile, expanding to 8 columns for tablets. 

Margins are generous (20px) to prevent the UI from feeling cramped. Vertical rhythm is maintained through "Stacking" logic: elements within a card use 12px gaps, while the cards themselves are separated by 16px to 24px of whitespace. 

Content should be bottom-weighted to facilitate easy thumb-reach on mobile devices, with the most critical "AI Insights" appearing in the middle-third of the screen.

## Elevation & Depth
Depth is created through a combination of **Glassmorphism** and **Ambient Shadows**.

1.  **The Base:** Midnight Blue solid background.
2.  **The Canvas:** Large cards use a semi-transparent fill (`#1E293B` at 60% opacity) with a `20px` background blur.
3.  **The Float:** Active elements, such as the FAB or focused AI Insight cards, use a slightly lighter fill with a 1px inner border (`#F8FAFC` at 10% opacity) to simulate light catching the edge of the glass.
4.  **Shadows:** Use extra-diffused shadows with a slight Indigo tint (`rgba(99, 102, 241, 0.15)`) rather than pure black to keep the dark mode feeling vibrant and "deep" rather than flat.

## Shapes
The shape language is defined by oversized, friendly radii that contrast with the technical monospaced typography. 

- **Primary Cards:** 24px corner radius.
- **Secondary Buttons/Inputs:** 12px corner radius.
- **FAB/Chips:** Fully pill-shaped (rounded-full).

All glass panels must have a subtle 1px border stroke to maintain definition against the dark background.

## Components

- **Bottom Navigation & FAB:** A floating dock style. The FAB is positioned in the center, utilizing a vibrant Electric Indigo gradient. The dock itself is a glass panel with a background blur.
- **AI Insights Cards:** Feature a subtle "glow" border using the Cyan or Indigo accent colors. These cards should feel more "alive" than standard tasks, perhaps with a very slow, pulsating background gradient.
- **Dynamic Progress Widgets:** Use thick, rounded stroke ends for circular trackers. Incorporate monospaced JetBrains Mono for the percentage/time readouts.
- **Habit Streak Heatmaps:** Use a monochromatic scale of Deep Purple. Intense activity is Electric Indigo; inactive days are the base Graphite color.
- **Time-Blocking Blocks:** Utilize a "left-accent" border. The block itself is a low-opacity version of the category color, ensuring text remains the highest contrast element.
- **Input Fields:** Modern, "Ghost" style. No heavy background; only a bottom border or a very subtle glass fill that brightens on focus.