# Pixel Studios — Staff ID Cards

Print-ready CR80 staff cards (85.6 × 54 mm) for Pixel Studios, using the studio's
own mark, lockup, Outfit typeface and ink/teal palette.

| File | What it is |
| --- | --- |
| `pixel-studios-id-cards-a4.pdf` | **Print this.** 3 × A4 pages, 2 employees per page (front + back side by side), cards at true 85.6 × 54 mm. |
| `index.html` | Card builder — screen preview of every card, plus a **Print cards** button. |
| `png/*.png` | Each card as a 1012 × 638 px PNG (CR80 at 300 dpi), front and back. |
| `preview-front-back.png` | One-sample front/back pair for quick review. |
| `data/employees.json` | The roster — edit this to change names, roles, emails, photos. |
| `data.js`, `qr-data.js` | Generated files the HTML needs so it also works from `file://`. |
| `tools/build-qr.py` | Regenerates `data.js` and the QR codes. |

## Editing the roster

1. Open `data/employees.json`.
2. Change/add employees. Fields: `id`, `name`, `role`, `studio`, `email`, `phone`,
   `initials`, and optionally `photo` (path to a square JPEG/PNG).
3. Run `python3 tools/build-qr.py` to rebuild `data.js` + QR codes.
4. Open `index.html` and print, or regenerate the PDF (see below).

Defaults that apply to every card (issue/valid dates, emergency contact, company
details and logo paths) live under `company` and `defaults` in the same file.

If an employee has no `photo`, the card shows their initials in a photo frame —
that's what the current samples use.

## Printing

**PDF (recommended for a print shop):** send `pixel-studios-id-cards-a4.pdf`.
Print at **100% / Actual size** (no "fit to page"), on 300 gsm card or PVC.
Corner-radius is 28 px on the design ≈ 2.4 mm; cut with a 3 mm-radius die or
rounder after printing.

**From the browser:** open `index.html` → **Print cards** → paper A4, margins
**None**, scale **100%**, **Background graphics on**.

For PVC cards, print the fronts on one face and backs on the other with the
sheet flipped on the long edge, then laminate/encode as your card printer expects.

## About the QR code

Each back carries a QR that points to
`https://pixelstudios.ng/verify/<STAFF-ID>?k=<checksum>`. Right now that page
does not exist on the site — the code is a placeholder. Either publish a
verification page at that path or change `VERIFY_BASE` in `tools/build-qr.py`
to a URL you control (a `wa.me` link or `mailto:` also works) and rebuild.

## Printing placeholders — replace before issue

These samples use invented staff records so you can see the design. Replace the
names, roles, emails and ID numbers with real data before printing, and add the
real photos. If you want the emergency-contact line to be a specific person
rather than the studio line, update `defaults.emergency`.
