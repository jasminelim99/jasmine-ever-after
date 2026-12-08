# Photography

The site uses **seven brand images supplied by the owner** (four scenes and three step photos) (custom-generated for Jasmine Ever After).
No stock photography is used. Sections without a dedicated image are designed with typography,
soft backgrounds and fine lines instead.

| Slot (`src/lib/images.ts`) | File | Used for |
|---|---|---|
| `couple` | `public/images/brand/couple-garden-kiss.jpg` | Homepage hero; planner setup |
| `bride` | `public/images/brand/bride-portrait-bouquet.jpg` | Wedding Inspiration (Classic Elegance); log in / sign up page |
| `ceremony` | `public/images/brand/garden-ceremony-arch.jpg` | Wedding Inspiration (Garden Romance); closing arch |
| `reception` | `public/images/brand/reception-table-blush.jpg` | Wedding at a Glance; dashboard until the couple adds their own photo |

Rules: bright natural daylight, warm ivory, champagne and soft beige; no dark filters or heavy overlays;
crop responsively but never distort. Originals are 1122 × 1402 (portrait), so layouts frame them
as portraits rather than stretching them full-width.

To replace an image: overwrite the file (or add a new one and point `src` at it), then update its
size and focal point in `src/lib/images.ts`.

## How It Works step photos (supplied Dec 2026)

Cut from one supplied three-panel image (each about 715 × 720, square). `photoSlots` in
`src/lib/images.ts` points at them; setting a slot back to `null` shows the designed champagne panel.

| Slot | File | Step |
|---|---|---|
| `rings` | `public/images/brand/step-rings.jpg` | 1 · Tell Us About Your Wedding |
| `stationery` | `public/images/brand/step-stationery.jpg` | 2 · Organise Your Wedding Plan |
| `florals` | `public/images/brand/step-florals.jpg` | 3 · Enjoy Your Journey |

These are smaller than the scene photos. They look sharp at the size the section shows them; for
larger use, ask the owner for the full-resolution originals.
