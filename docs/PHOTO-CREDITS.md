# Photography

The site uses **four brand images supplied by the owner** (custom-generated for Jasmine Ever After).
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

## Photo slots waiting for photography

`photoSlots` in `src/lib/images.ts` marks frames designed for photos the owner will supply later
(How It Works: `rings`, `stationery`, `florals`). While a slot is `null`, `PhotoSlot` shows an
art-directed champagne panel. Add the file to `public/images/brand/` and set the slot to show it.
