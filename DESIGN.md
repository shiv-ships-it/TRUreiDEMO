---
name: TRUrei REPS Tracker
description: A calm ledger for logging real estate hours, forest teal on warm paper.
colors:
  forest-teal: "#0f5c54"
  forest-teal-deep: "#0b4a44"
  teal-tint: "#e3f0ee"
  teal-tint-strong: "#cfe5e1"
  series-2: "#3f8a80"
  series-3: "#7db0a8"
  series-4: "#b5d3ce"
  warm-paper: "#faf8f4"
  paper-shade: "#f3f0e9"
  ledger-white: "#ffffff"
  hairline: "#e7e2d9"
  hairline-strong: "#d5cfc3"
  hairline-hover: "#b9b2a4"
  slate-ink: "#1b2430"
  slate-muted: "#5f6b7a"
  counted-green: "#2e7d4f"
  counted-green-bg: "#e6f2ea"
  amber-ink: "#8a5a12"
  amber-bg: "#fbf1dc"
  amber-line: "#e8cf98"
  error-red: "#b42318"
  error-bg: "#fce9e7"
typography:
  display:
    fontFamily: "Bricolage Grotesque Variable, Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 7.2vw, 4.9rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage Grotesque Variable, Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 4.2vw, 2.75rem)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.25
rounded:
  sm: "6px"
  md: "10px"
  lg: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.forest-teal}"
    textColor: "{colors.ledger-white}"
    rounded: "{rounded.md}"
    padding: "0 17.6px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.forest-teal-deep}"
  button-secondary:
    backgroundColor: "{colors.ledger-white}"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.md}"
    height: "44px"
  button-quiet:
    textColor: "{colors.forest-teal}"
    rounded: "{rounded.md}"
    height: "44px"
  input:
    backgroundColor: "{colors.ledger-white}"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.md}"
    height: "44px"
  tag-counted:
    backgroundColor: "{colors.counted-green-bg}"
    textColor: "{colors.counted-green}"
    rounded: "{rounded.pill}"
  tag-not-counted:
    backgroundColor: "{colors.amber-bg}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.pill}"
  ledger-sheet:
    backgroundColor: "{colors.ledger-white}"
    rounded: "{rounded.lg}"
  panel:
    backgroundColor: "{colors.ledger-white}"
    rounded: "{rounded.lg}"
    padding: "20px"
  option-row:
    backgroundColor: "{colors.ledger-white}"
    rounded: "{rounded.lg}"
    height: "84px"
  modal-wide:
    backgroundColor: "{colors.ledger-white}"
    rounded: "{rounded.lg}"
    width: "680px"
---

# Design System: TRUrei REPS Tracker

## Overview

**Creative North Star: "The Ledger You Can Write In"**

The system is a bookkeeper's page made interactive: warm paper ground, white sheets ruled with hairlines, slate ink, and one saturated colour, forest teal. Lists are ruled rows rather than cards. Hours are the subject, so figures are tabular and status is the only thing allowed to change colour. The tone is calm, plain-spoken and honest about what it does not know.

Two modes share one set of tokens. The marketing page is Persuade mode: large Bricolage Grotesque headlines, generous section spacing, a live sample ledger as the first viewport, and one committed teal field at the close. The app (Overview, Properties, Entries, Documents, Settings, auth, onboarding) is Operate mode: Hanken Grotesk throughout, dense and quiet, 44px touch targets, display type only on the wordmark and the auth and onboarding headings.

**Key Characteristics:**
- Warm paper ground with white ledger sheets and hairline rules.
- Forest teal is the only saturated colour; amber, green and red appear only to mean status.
- Rows and ruled lines carry lists; panels group summaries; image-led records (documents) are the one card grid.
- Tabular figures wherever hours appear.
- One responsive navigation of five items (Overview, Properties, Entries, Documents, Settings) that changes form by breakpoint.
- Near-flat depth: one faint shadow on sheets, a larger one only on floating layers.
- Forms are centred modals, not side drawers; they become bottom sheets on phones.

## Colors

A restrained palette: neutral paper and slate, one teal, and a small status set that is never decorative.

### Primary
- **Forest Teal** (#0f5c54): primary buttons, links, active navigation, meter fills, focus ring, caret, the wordmark, the pin on aerial photos, the marketing close field and the auth side panel. Deep variant (#0b4a44) is hover only.
- **Teal Tint** (#e3f0ee) and **Teal Tint Strong** (#cfe5e1): selected and hover fills, info notices, avatar and icon wells, file-type tiles, focus halo on fields.
- **Series 2 to 4** (#3f8a80, #7db0a8, #b5d3ce): lighter steps of the accent for data bars; never new hues.

### Neutral
- **Warm Paper** (#faf8f4): page ground, drop zones, option art wells. **Paper Shade** (#f3f0e9): sidebar, table headers, thumbnails, quiet notices, hover fill.
- **Ledger White** (#ffffff): sheets, panels, inputs, dialogs, bottom tabs.
- **Hairline** (#e7e2d9), **Hairline Strong** (#d5cfc3) and **Hairline Hover** (#b9b2a4, `--line-hover`): row rules and panel borders; control borders; the border a control or option takes on hover.
- **Slate Ink** (#1b2430): text, toasts, dialog backdrop base, and the required-field asterisk. **Slate Muted** (#5f6b7a): secondary text and icons.

### Status
- **Counted Green** (#2e7d4f on #e6f2ea): hours that count, completed checklist items, "added" confirmations.
- **Amber Ink** (#8a5a12 on #fbf1dc, line #e8cf98): hours that do not count, and cautions.
- **Error Red** (#b42318 on #fce9e7): errors, destructive actions and the active mic.

### Named Rules
**The Status-Only Rule.** Green, amber and red mean counted, not counted, and error. They never decorate, status is paired with a label or icon, and the required-field asterisk (`.req`) is ink, not red, because "required" is not an error.
**The One Voice Rule.** Teal is the only saturated hue. The large teal fields are the marketing close and the wide auth side panel.

## Typography

**Display Font:** Bricolage Grotesque Variable (with Hanken Grotesk Variable, system-ui)
**Body Font:** Hanken Grotesk Variable (with system-ui, Segoe UI)

**Character:** Bricolage brings a slightly inked, human weight to headlines and the "TRUrei" wordmark; Hanken keeps everything operational plain and legible. Fixed ramp tokens: 0.75, 0.8125, 0.9375, 1.0625, 1.25, 1.5, 1.875rem (`--t-xs` to `--t-2xl`).

### Hierarchy
- **Display** (700, clamp 2.5rem to 4.9rem, 1.02, -0.035em): marketing hero only, max 17ch.
- **Headline** (700, clamp 1.75rem to 2.75rem, 1.08, -0.025em): marketing section titles and the closing statement; auth heading 1.875rem and onboarding heading clamp 1.75 to 2.25rem use the same face.
- **Title** (Hanken 700, 1.875rem, 1.15): app page titles. Panel titles 1.0625rem 700; section headings and dialog titles 1.25rem 700.
- **Body** (400, 0.9375rem, 1.5): default UI text. Marketing lead copy 1.0625 to 1.25rem in muted slate, max 54ch.
- **Label** (600, 0.8125rem; 0.75rem for tags and tab labels): field labels, tags, small buttons. Table headers and modal section headings (`.sec-h`) are 0.75rem uppercase, 700, 0.05em, muted.

### Named Rules
**The Tabular Hours Rule.** Any number a user adds up (hours, durations, totals) uses tabular figures (`.num`).
**The Display Stays Home Rule.** Bricolage is for marketing headlines, auth and onboarding headings, the wordmark and the hours total in the sample ledger. App page content, modals and forms are Hanken.

## Layout

Content sits in a centred column: marketing 1160px, app pages 1040px (680px for narrow forms), onboarding one centred 560px column for all four steps (edges never move between steps), auth form 400px. Spacing is rem-based in small steps (0.25 to 1.25rem inside components) with fluid clamp() section padding on marketing (3rem to 6rem).

Lists share one row grid: time column (3.6 to 4rem), flexible description, duration, status tag; on narrow screens the tag drops under the description. Documents are a card grid, auto-fill at 210px minimum (two columns on phones), with a filter bar above.

Auth is a 60/40 split from 1100px: the form on the left, an inset teal panel on the right (inset 1rem, sticky, full height). Below 1100px the panel is hidden and only a compact badge remains.

Onboarding has a short segmented step indicator (28px segments, the current one 40px) centred in the top bar, with Skip at the right. Steps use full-width option rows (`.pick`: 64px art well, title, description, check at the right) and a full-width primary button; only the primary action is a button at full width.

Navigation is one component in three forms. Below 640px: a fixed five-item bottom tab bar (64px) plus a round add button, logo in the top bar. 640 to 1023px: a 72px icon rail with labels visually hidden. From 1024px: a 232px sidebar with logo and labels. A floating Feedback pill appears from 640px. The marketing ledger collapses from rail-plus-rows (340px rail at 900px) to a stacked rail over rows.

### Add-entry modal (signature form)
Titled sections separated by a hairline, each headed by a small uppercase label (`.sec` / `.sec-h`). Order: what happened (Title and Description, each with a mic button inside the field), Time, Date, details, attachments. The Time field has a full-width segmented toggle (Duration | Start / End), duration chips plus always-visible hours and minutes boxes with a running total in teal, and a one-line horizontally scrolling Quick fill row. Date is a single row that shows the formatted date (for example "Nov 28, 2026") and opens the native calendar. Attachments use a dashed drop zone. The property form shows address first, optional name later, and an optional "Details" group.

## Elevation & Depth

Flat by default, separated by hairlines and tonal steps (paper, paper shade, white). Sheets and panels carry at most the faint ambient shadow; larger shadow belongs to layers that float above the page.

### Shadow Vocabulary
- **Sheet** (`0 1px 2px rgba(27,36,48,.06), 0 4px 14px rgba(27,36,48,.05)`): marketing ledger, sample export, selected segmented control, address list, document card hover, feedback pill.
- **Pop** (`0 10px 34px rgba(27,36,48,.16), 0 2px 6px rgba(27,36,48,.08)`): dialogs, popovers, toasts, the mobile add button, the demo flag on the auth panel.

### Named Rules
**The Rule-Before-Shadow Rule.** Separate with a hairline first; reach for a shadow only when a layer actually floats. Selected options use a 1px teal ring, not a shadow.

## Shapes

Soft but not bubbly: 6px (small), 10px controls, inputs, map and photo frames, 16px sheets, panels, option rows, document cards and dialogs, full pill for tags, chips and the feedback button, circles for avatar, checklist marks, mic and add buttons. Borders are 1px hairlines; selected options add a 1px teal ring and tint fill; drop zones use a dashed strong hairline. Wide modals are 680px, small modals 460px; below 640px a wide modal becomes a bottom sheet with 16px top corners.

## Components

### Buttons
- **Shape:** 10px radius, 44px minimum height (36px small, 52px large), weight 600.
- **Primary:** forest teal fill, white text; hover darkens to the deep teal; press nudges 1px down.
- **Secondary:** white with strong hairline border. **Quiet:** teal text, tint on hover. **Danger:** white with red border and text. **Light:** white on the teal close field.
- **Focus:** 2px teal outline, 2px offset (white on teal fields). Loading shows a spinner; disabled is 50% opacity.

### Inputs / Fields
- **Style:** white, 1px strong hairline, 10px radius, 44px tall; select has an inline chevron; hover moves the border to Hairline Hover.
- **Focus:** border turns teal with a 3px tint halo. **Error:** red border plus icon and text message. **Disabled:** paper shade fill.
- **Voice fields:** a 36px circular mic button sits inside Title and Description; while listening it turns error-tinted and pulses, with a status line below.

### Ledger rows (signature)
Ruled rows on a white sheet: time, bold description with muted sub-line, tabular duration, status tag. New rows slide in on a teal tint that fades. Used for the marketing sample, Overview recent entries and Entries grouped by day.

### Tags and notices
Pill tags: neutral, counted (green), not counted (amber), accent (teal). Notices are 10px boxes in warn, info or plain, always with an icon.

### Meter and bars
A 10px pill track in hairline with a teal fill that animates width; bars use 8px tracks with the teal series steps.

### Panels, chips, option rows, segments
White 16px panels with a hairline border for summaries. Chips are 40px pill toggles that turn teal-tint when pressed. Option rows (`.pick`) are 84px selectable rows with a small line illustration well (RentalArt: house, building and similar rental types in teal strokes), a teal ring and check when chosen. Segmented controls sit on paper shade with a white selected thumb.

### Property snapshot
A card section on a property: a view toggle (aerial photo from USGS, or OpenStreetMap map) in a 8:5 frame with a teal pin on aerial, a caption with coordinates, an optional street-level photo with attribution, and ruled fact rows (muted label, bold value).

### Documents
Card grid of 16px cards: a 4:3 thumbnail (image, or a teal-tint file-type tile with the extension in caps), name, muted meta and tags. Hover moves the border to Hairline Hover and adds the Sheet shadow. Upload and Document details open as wide modals.

### Navigation
Bottom tabs, icon rail and sidebar (see Layout). Items are muted slate, active is teal on teal tint. Sticky 64px top bar with notifications, help, invite and an avatar.

### Dialogs and toasts
Native dialogs. Wide centred modals (680px) carry Add or Edit entry, Add or Edit property, Upload and Document details, with a sticky footer; small 460px modals carry Invite, Help and Feedback. Both fade and rise 12px; wide modals become bottom sheets on phones. The side-drawer variant is no longer used by any screen. Toasts are slate ink pills with a mint action link.

## Do's and Don'ts

### Do:
- **Do** express lists as ruled rows with tabular numbers; use panels for grouped summaries and cards only where an image or file thumbnail leads (documents).
- **Do** reserve green, amber and red for counted, not counted and error, with a text or icon label; keep the required asterisk in ink.
- **Do** keep teal as the only saturated hue and draw data series from its tints.
- **Do** use centred modals for create and edit flows, titled by small uppercase sections, with the primary action in the sticky footer.
- **Do** keep touch targets at 44px or more and respect reduced motion (all animation collapses).
- **Do** use Bricolage for marketing headlines, auth and onboarding headings and the wordmark; Hanken everywhere else.
- **Do** label all sample data as sample and use cautious, plain tax wording.

### Don't:
- **Don't** use cards in an equal-icon grid or a split headline-left, screenshot-right hero; the sample ledger is the hero.
- **Don't** use colour alone for status or add decorative gradients or extra accent hues. One exception is approved: the login and signup side panel uses a pale-mint gradient of soft clouds built only from the existing teal tints (dark teal text and chart on it) (CSS only, slow 40-second drift, off for reduced motion), and onboarding uses a very faint static version of the same blobs on the paper ground. Never put a gradient behind dense app screens.
- **Don't** use shadows for separation at rest; hairline first.
- **Don't** present estimates as tax advice or invent testimonials, logos or usage figures.

## Known drift (recorded, not canonised)

These exist in the shipped code and are not part of the system; new surfaces must not copy them.
- **Auth panel radius.** The side panel uses a 24px radius; the system's largest radius is 16px. The panel was reworked: it now holds the weekly-hours bar chart (sample data), true copy and a labelled sample entry, and its gradient uses only token teal tints. The earlier placeholder testimonial, AI badge and "AI flagged this entry" demo flag were removed.
- **Off-token colours.** Literals outside the palette: #bfdcc9 (counted tag border), #c3dedb (auth badge border), #d3ebe7 and #9fe0d6 (light text on teal and toasts), plus #fff in several places where `--surface` exists. The Google logo in auth uses its brand colours.
- **Literal font sizes.** 2.5rem auth wordmark, 1.375, 1.5 and 1.75rem wordmark sizes, 2.2rem mobile hero, 1.75 and 1.5rem ledger sum, 0.875rem export rows, 1rem mobile lede bypass the `--t-*` ramp.
- **Display on a total.** The marketing ledger total uses Bricolage on a number; the Display Stays Home rule allows it only there.
- **Unused CSS.** `dialog.drawer` styles remain although no screen uses the drawer variant.
