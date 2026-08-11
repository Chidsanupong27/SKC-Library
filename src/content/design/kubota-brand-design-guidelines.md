Authoritative reference for SKC brand colors and how to apply them in slides, dashboards, and reports. The goal is that anything produced "on brand" uses the correct identity colors, the right color for the right context, and an accessible, consistent palette. Source data: SKC corporate brand guideline sheet.

> Status note: Color data is verified. Typography and logo sections are scaffolded but NOT yet sourced — see **Open items to verify** before relying on them.

## Quick reference (digital tokens)

```
/* Core identity */
--kubota-blue:    #00A8A9;  /* corporate identity */
--kubota-orange:  #FF6600;  /* product / service / dealer */
--black:          #000000;
--white:          #FFFFFF;

/* Extended palette (accents) */
--yellow-gold:    #CBAF00;
--olive-khaki:    #E39300;  /* verify — source value reads orange, not olive */
--red:            #D33544;
--blue-2:         #0074B0;
--sage-green:     #72AF2E;

/* Neutrals — SUGGESTED defaults, not in the source sheet */
--grey-dark:      #4D4D4D;
--grey-mid:       #999999;
--grey-light:     #E6E6E6;
```

## 1. Core brand colors

These two are the fixed identity colors. Print specs (Pantone/CMYK) are for press; HEX/RGB are for screen.

### Kubota Blue — สีคูโบต้าบลู (Corporate Color Identity)
- HEX `#00A8A9` · RGB 0 / 168 / 169
- CMYK C100 M0 Y40 K0 · PANTONE 320 C (or DIC 177)
- **Use for:** corporate-image communication, internal and external — anything representing the organization itself. This is *the* identity color of SKC.

### Kubota Orange — สีส้มคูโบต้า (Product Color Identity)
- HEX `#FF6600` · RGB 255 / 102 / 0
- CMYK C0 M80 Y100 K0 · PANTONE 1585 C
- **Use for:** anything about products, parts, service, and Siam Kubota dealer stores (ร้านผู้แทนจำหน่ายสยามคูโบต้า).

### Choosing Blue vs Orange — the key rule
The split is *corporate vs product*. If the piece speaks for the company (annual reviews, org announcements, internal BI, company-level KPIs) lead with **Blue**. If it's about machines, parts, after-sales service, or dealers, lead with **Orange**. When unsure, default to Blue as the primary and use Orange as an accent for product/service highlights.

## 2. Extended palette

Beyond the two identity colors, these accents are approved for design work. HEX values are derived from the source RGB triples (the reliable digital values); Pantone/CMYK are retained for print.

| Name        | PANTONE | CMYK              | RGB           | HEX       | Suggested role |
|-------------|---------|-------------------|---------------|-----------|----------------|
| Kubota Blue | 320 C   | C100 M0 Y40 K0    | 0 168 169     | `#00A8A9` | Primary / corporate |
| Yellow-Gold | 117 C   | C25 M30 Y100 K0   | 203 175 0     | `#CBAF00` | Warning / highlight |
| Olive/Khaki | 2019 C  | C10 M0 Y100 K0    | 227 147 0     | `#E39300` | Accent (verify) |
| Red         | 2035 C  | C0 M100 Y100 K0   | 211 53 68     | `#D33544` | Negative / alert |
| Blue (2)    | 2151 C  | C80 M35 Y0 K35    | 0 116 176     | `#0074B0` | Secondary / info |
| Sage Green  | 377 C   | C60 M10 Y100 K0   | 114 175 46    | `#72AF2E` | Positive / success |
| Black       | —       | —                 | 0 0 0         | `#000000` | Text |

## 3. Neutrals (greys)

The source sheet lists Dark Grey and Light Grey but gives no values. Until SKC supplies the official greys, use this neutral ramp (clearly a *default*, swap in official values when available):

| Token        | HEX       | Use |
|--------------|-----------|-----|
| Dark Grey    | `#4D4D4D` | Body text on light, axis labels |
| Medium Grey  | `#999999` | Secondary text, gridlines |
| Light Grey   | `#E6E6E6` | Backgrounds, dividers, table zebra |

## 4. Recommended color pairings (คู่สีที่แนะนำ)

- **Kubota Blue + White** — clean corporate look.
- **Kubota Blue + Grey ramp** (dark → mid → light) — data-dense layouts, dashboards.
- **Kubota Orange + Black** — bold product/service callouts.

Keep one identity color dominant per piece; don't give Blue and Orange equal weight in the same view — it muddies the corporate-vs-product signal.

## 5. Dashboard & chart palettes

Derived guidance for data visualization so charts stay on-brand and readable.

### Categorical series (use in this order)
`#00A8A9` (Blue) → `#FF6600` (Orange) → `#0074B0` (Blue 2) → `#72AF2E` (Sage) → `#CBAF00` (Yellow-Gold) → `#D33544` (Red).
This ordering leads with identity colors and keeps adjacent hues distinguishable.

### Single-series / sequential
Use a single-hue ramp from Kubota Blue: light `#B3E5E5` → `#66CCCC` → `#00A8A9` → dark `#007273`. Good for heatmaps and intensity scales.

### Status / semantic colors
- Positive / good / up → Sage Green `#72AF2E`
- Warning / watch → Yellow-Gold `#CBAF00`
- Negative / bad / down → Red `#D33544`
- Neutral / informational → Blue 2 `#0074B0`

### Contrast & accessibility
- Don't put Kubota Blue text on white at small sizes — the contrast is marginal. Use Dark Grey or Black for body text; reserve Blue for headers, fills, accents.
- Orange `#FF6600` on white is fine for large elements but weak for small text; pair it with Black for labels.
- Aim for WCAG AA (≥4.5:1) on any text users must read.

## 6. Presentation (deck) usage

- Title slides / section dividers: Kubota Blue background, white text.
- Product/service/dealer content: introduce Orange as the accent.
- Body slides: white background, Dark Grey body text, Blue headers.
- One accent color per slide as the emphasis — avoid rainbow slides.
- Follow the `pptx` skill for file construction; this skill governs *color & style* only.

## 7. Typography — NOT YET SOURCED

Placeholder. Provide the official Kubota/SKC typefaces (Thai + Latin), weights, and any heading/body rules, and this section will be completed. Do not assume a typeface until confirmed.

## 8. Logo usage — NOT YET SOURCED

Placeholder for logo files and rules (clear space, minimum size, approved color variants, what not to do). Drop official logo assets into an `assets/` folder in this skill and document the rules here. Do not recreate or recolor the logo without the official guideline.

## Open items to verify
1. **Olive/Khaki `#E39300`** — source value reads as orange; the CMYK implies a yellow-green. Confirm the intended HEX.
2. **Official greys** — replace the suggested ramp in §3 with SKC's real values.
3. **Typography** (§7) — supply official fonts.
4. **Logo** (§8) — supply official assets and rules.

_Source: SKC corporate brand guideline sheet._
