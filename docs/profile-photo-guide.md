# Profile photo guide — what to put in each placeholder

Every profile hero has one large placeholder (**4:3, 1600 × 1200 px**) and three smaller
gallery placeholders below it. This is what to shoot for each niche so the page stops
looking like a template. Export at 1600 × 1200 for the hero, 800 × 600 for gallery
thumbs, JPEG quality ~80, and keep each file under ~250 KB.

## How to shoot every niche

- **One clear subject**, not a collage. The headline next to it already says what you do.
- **Shoot at eye level** with the subject in the real workspace. Real photos beat stock.
- **Leave breathing room** at the top-left of the hero frame — the placeholder label and
  corner marks sit there.
- **Consistent light** across all the photos on one site; don't mix a flash shot with a
  window shot.
- **No logos you don't own, no customer faces without permission**, no number plates, no
  screens showing someone's private data.

## Per niche

| Niche | Hero shot | Three gallery shots | Avoid |
| --- | --- | --- | --- |
| Bakery | The counter mid-service, one hero bake in focus | Cut loaf close-up; hands shaping dough; the shopfront | Generic cake stock |
| Café | A full cup on a table with the room behind it | Roast beans; barista at work; the best seat | Empty room with no warmth |
| Restaurant | One plated dish, table setting visible | Kitchen pass; the dining room; a signature drink | Blurry low-light plates |
| Catering | A laid table before guests arrive | Buffet in place; a canapé close-up; the team setting up | Half-eaten plates |
| Barbershop | A finished cut, barber and client in frame | Chair and tools; the pole or shopfront; beard-trim detail | Trendy stock haircuts |
| Salon / beauty | A finished look, client comfortable | Treatment room; products in use; reception | Before/after that shames the client |
| Tailor / atelier | A garment on the stand, stitching in focus | Fabric swatches; hand-finishing detail; fitting | Lit to hide the fabric |
| Legal | The consultation room, two chairs, no people | Building or entrance; practice-area desk detail; team at work | Gavel and scales stock |
| Accounting / finance | A desk with a real working set of papers | The team reviewing; the office; a client meeting | Money piles, calculator clichés |
| Recruitment / people | A genuine interview or workshop moment | Office culture; a team huddle; the workspace | Staged handshake |
| Coaching | A one-to-one session, mid-conversation | Whiteboard notes; the room; a walk-and-talk | Trophy or podium stock |
| Education / school | A classroom in use | Campus or entrance; a workshop; a teacher with students | Empty desks |
| Community | A real gathering, people engaged | The space; a programme session; volunteers | Charity-stock poses |
| Library / academic | Shelves with a reader in frame | Reading room; archive detail; a study corner | Dark gloomy aisles |
| Creative studio | The best single piece of work, well lit | Process shots; the studio; a wall of work | A grid of every project |
| Photography | Your strongest single frame | Behind the scenes; a set-up; a printed print | Watermarked files |
| Property | A property exterior at golden hour | Living room; kitchen; the street or view | Wide-angle distortion |
| Architecture / build | The finished building or site, straight lines | Drawing or model; a mid-build stage; a detail | Lens tilt that bends walls |
| Retail | A shelf styled with your actual stock | Product close-up; the shopfront; packaging | Crowded unlit shelves |
| Produce / farm | Harvest in hand or on the stall | Field or greenhouse; crates ready; the team | Stock "farmer smiling" |
| Automotive | A completed job under workshop light | The bay and tools; a detail shot; the forecourt | Unlicensed badges or plates |
| Delivery / transport | A handover or loaded van, real street | Depot; route map or van; the team | Speeding-vehicle stock |
| Travel / tours | The destination moment people book for | Route or map; transport; a guide with guests | Unlicensed landmark stock |
| Home services | A finished job, before/after pairing | Tools in use; the team; the vehicle | Stock boiler rooms |
| Healthcare / care | The clinic room, welcoming and clean | Reception; a clinician at work; equipment in place | Patients identifiable without consent |
| Software / product | The real interface on screen, legible | The team building; a device in hand; the workflow | Fake dashboards with invented numbers |
| Security / IT | A controlled workspace, screens in focus | Server room; monitoring desk; access control | Anything implying a certification you don't hold |
| Events | A room set and lit before guests arrive | Detail of the styling; the run sheet; the team at work | Blurry party photos |
| Film / media | A frame from the work, correctly letterboxed | Behind the camera; edit suite; a stills wall | Screenshots with burned-in text |
| Music / audio | The room or instrument that defines the sound | Console detail; a session; artwork | Headphones stock |

## Replacing the placeholder

1. Put the photo at `nfc-site/assets/profile-art/<your-file>.jpg` (or any path you serve).
2. In `nfc-site/profiles/profiles-hero-v2.js`, the hero markup is generated; swap the
   `<img>` source in `heroMarkup()` for the profile, or set `profile.art` in
   `assets/js/profile-templates.js` to a value your build maps to that file.
3. Keep `width="800" height="520"` (or update both) so the layout never shifts while loading.
4. Write real alt text: what the photo shows, not "image placeholder".

Once real photos are in, the "IMAGE PLACEHOLDER · REPLACE WITH YOUR PHOTO" label and the
size note can be removed for that profile — they exist to stop an empty box shipping.
