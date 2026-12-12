---
name: Tidewater
colors:
  surface: '#f6faf9'
  surface-dim: '#d7dbda'
  surface-bright: '#f6faf9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f4f3'
  surface-container: '#ebefee'
  surface-container-high: '#e5e9e8'
  surface-container-highest: '#dfe3e2'
  on-surface: '#181c1c'
  on-surface-variant: '#41484a'
  inverse-surface: '#2d3131'
  inverse-on-surface: '#edf2f1'
  outline: '#71787b'
  outline-variant: '#c1c8ca'
  surface-tint: '#3b6470'
  primary: '#00242c'
  on-primary: '#ffffff'
  primary-container: '#0b3a45'
  on-primary-container: '#7ba4b1'
  inverse-primary: '#a3cddb'
  secondary: '#1f6776'
  on-secondary: '#ffffff'
  secondary-container: '#abedfe'
  on-secondary-container: '#276d7c'
  tertiary: '#2d1d00'
  on-tertiary: '#ffffff'
  tertiary-container: '#483100'
  on-tertiary-container: '#cd941b'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#bfe9f7'
  primary-fixed-dim: '#a3cddb'
  on-primary-fixed: '#001f27'
  on-primary-fixed-variant: '#224c58'
  secondary-fixed: '#abedfe'
  secondary-fixed-dim: '#8fd0e2'
  on-secondary-fixed: '#001f26'
  on-secondary-fixed-variant: '#004e5c'
  tertiary-fixed: '#ffdeaa'
  tertiary-fixed-dim: '#fabc44'
  on-tertiary-fixed: '#271900'
  on-tertiary-fixed-variant: '#5f4100'
  background: '#f6faf9'
  on-background: '#181c1c'
  surface-variant: '#dfe3e2'
typography:
  display-lg:
    fontFamily: Familjen Grotesk
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Familjen Grotesk
    fontSize: 30px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Familjen Grotesk
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Familjen Grotesk
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Familjen Grotesk
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Instrument Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Instrument Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Instrument Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Instrument Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-md:
    fontFamily: Instrument Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  label-sm:
    fontFamily: Instrument Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 0.75rem
  margin: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system supports a calm, professional retail banking experience designed for everyday financial clarity and trust. The interface evokes steadiness, transparency, and quiet confidence, helping users manage balances, transfers, and cards without visual noise.

The aesthetic blends **Minimalism** with **Corporate / Modern** structure: generous breathing room, crisp 1px borders on neutral surfaces, and restrained color accents. Visuals rely strictly on clean typography, geometric card skins, and thin 1.75px line icons. Stock photography, people illustrations, neon hues, glassmorphism, and emoji are excluded from the interface.

## Colors

The palette is anchored in a light-mode surface hierarchy with deep petrol-teal authority and a single warm accent:

- **Primary (`#0B3A45`)**: Deep petrol-teal used for primary brand moments, top headers, and high-emphasis surfaces.
- **Secondary (`#14606F`)**: Mid-teal reserved for interactive links, active tab indicators, and secondary buttons.
- **Tertiary (`#F4B63F`)**: Warm saffron used sparingly for one key action per screen and small, high-priority highlights.
- **Neutral & Surfaces**: App background `#EEF2F1`; elevated cards and sheets `#FBFCFB` paired with a 1px `#D5DEDC` border.
- **Typography**: Primary text `#1B2B30`; secondary text and metadata `#5F7378`.
- **Semantic & Financial**: Money in `#2F9A6A`, money out `#B8404F` (muted rose), warning `#C98A12`, error `#C0262D`, and soft lilac `#CFC9F2` for avatars and secondary chart series.
- **Bank Card Skins**: Petrol Tide (`#0B3A45` to `#14606F`), Saffron Dune (`#F4B63F` to `#E58E2B`), and Lilac Dusk (`#8B80D6` to `#4C3F9C`).

## Typography

**Familjen Grotesk** (Semi-Bold, 600) is used for all headings, screen titles, and account balances. **Instrument Sans** is used for body copy, transaction descriptions, and UI labels.

- **Sentence case only**: All headings, buttons, tabs, and labels must use sentence case; all-caps styling is prohibited.
- **Financial formatting**: All monetary values use tabular numerals (`tabular-nums`), Nigerian naira (`₦`) currency prefix, and explicit `+` or `-` signs for credits and debits.

## Layout & Spacing

The layout uses a **fluid grid** with **16px (`1rem`) side margins** on mobile and **12px (`0.75rem`) gutters** between grid columns. All interactive elements must maintain a minimum **44px × 44px** touch target.

- **Mobile (< 640px)**: Single-column stack with 16px outer margins and 16px vertical spacing between cards.
- **Tablet (640px – 1023px)**: 8-column fluid grid with 24px outer margins, allowing summary cards and quick actions to sit side by side.
- **Desktop (≥ 1024px)**: 12-column fluid grid capped at a comfortable reading width, pairing account overviews with transaction feeds.

## Elevation & Depth

Hierarchy is achieved through **low-contrast outlines** and **tonal layers** rather than heavy drop shadows.

- **Base canvas**: `#EEF2F1` provides a calm, matte backdrop.
- **Cards and sheets**: `#FBFCFB` surfaces sit cleanly above the canvas, separated by a crisp **1px `#D5DEDC` border** with no heavy shadows.
- **Modals and bottom sheets**: Use subtle, diffused ambient tinting only when overlaying active content, keeping the interface grounded and flat.

## Shapes

The shape language balances structured geometry with approachable, tactile edges:

- **Cards**: `16px` (`1rem`) border radius.
- **Inputs**: `8px` (`0.5rem`) border radius.
- **Buttons**: Pill-shaped (`9999px` radius) for primary, secondary, and action triggers.
- **Bottom sheets**: `28px` top-left and top-right border radius.
- **Avatars**: Fully round (`50%` radius).
- **Icons**: Thin `1.75px` stroke line icons.

## Components

- **Buttons**: Pill-shaped with a minimum 44px height and sentence-case labels. Primary key actions (one per screen) use warm saffron (`#F4B63F`) with `#1B2B30` text. Secondary buttons use `#14606F` outline or fill.
- **Cards**: `#FBFCFB` background, `16px` radius, `1px solid #D5DEDC` border, and `16px` internal padding.
- **Bank Card Skins**: Virtual and physical card previews use `16px` radius and linear gradients for Petrol Tide (`#0B3A45` to `#14606F`), Saffron Dune (`#F4B63F` to `#E58E2B`), and Lilac Dusk (`#8B80D6` to `#4C3F9C`).
- **Input Fields**: `8px` radius, `44px` minimum height, `#FBFCFB` fill, `1px solid #D5DEDC` border, shifting to `#14606F` on focus and `#C0262D` on error.
- **Lists & Transactions**: Clean rows with round `#CFC9F2` avatars or `1.75px` line icons on the left, sentence-case titles in `#1B2B30`, metadata in `#5F7378`, and right-aligned tabular-numeral `₦` amounts (`+` in `#2F9A6A`, `-` in `#B8404F`).
- **Chips & Tabs**: Pill-shaped filter chips; active tabs and links highlighted in `#14606F`.
- **Checkboxes & Radio Buttons**: Minimum 44px touch target, `#14606F` active state, `#D5DEDC` resting border.
- **Bottom Sheets**: `#FBFCFB` surface with `28px` top corner radius and a subtle drag handle.