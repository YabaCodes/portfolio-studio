# Aviation theme family: design

Date: 2026-12-27 (revised the same day after Yaba's review)
Status: approved to build by Yaba on 2026-12-27. Build plan for step 1: `docs/superpowers/plans/2026-12-27-aviation-foundation-pilot.md`
Prototype: `docs/superpowers/prototypes/aviation-pilot-liftoff.html` (approved as the direction for the pilot scene)

## 1. Intent

Portfolio Studio sells profession-themed portfolio sites. Each site is a living digital CV: the owner shows their work, updates it as their experience grows, and gives people ways to reach them by phone, social media or LinkedIn.

This design adds an aviation family of four themes, one per profession, each with its own opening scene. Yaba will pitch them in person on his next visit home, where he has a first user (his sister, a supply chain specialist at an airport), a likely customer (an aircraft technician) and a route to many cabin crew.

The medical theme already covers doctors. Its own signature moment and the sales side for both fields are separate later designs (section 11).

## 2. Goals

- Four themes that each open with a scroll-driven scene a person in that job recognises as theirs.
- One shared career log below every scene, so the expensive part (the scene) is the only thing that differs.
- Everything on a page comes from the customer's `profile.json`. A new customer costs about an hour of data entry.
- Comfortable on a mid-range phone on a slow connection.
- Demo sites live on a link Yaba can open on his phone during a pitch.

## 3. Non-goals

- Bookings, appointments, service listings, or a contact form. Contact is links only.
- Real 3D, or scenery used as the navigation menu.
- Photorealistic artwork. Version 1 is drawn in code. Each scene's artwork is a swappable part so richer artwork can replace it later.
- Changes to the medical theme or the existing eight themes.
- A separate repository. All of this lives in `portfolio-studio`.

## 4. Anti-goals

The build has failed, even if it works, when any of these is true:

- A recruiter cannot read the whole CV in under a minute.
- The content is unreachable or broken when animation is off, JavaScript fails, or the page is printed.
- Any text or number on a page was typed by hand into a theme for one customer.
- An opening takes longer than about ten seconds of normal scrolling to reach the CV. The prototype's length (about five screen heights) is approved as right.
- A page stutters or loads slowly on a phone.
- Four rough scenes ship in place of fewer polished ones. If time runs short, the last scene is dropped, not the polish.

## 5. Constraints

- Stack stays as is: Astro 5, Tailwind 4, TypeScript, Zod, static output, no new runtime dependencies.
- Themes plug in the way the other eight do: a preset name, a renderer, a pack folder for parts.
- Existing client profiles must keep validating unchanged.
- Demo pages wrap a theme under a sticky top bar. A pinned scene sits below that bar and sizes itself to the remaining height.
- Motion uses transforms and opacity only, driven by scroll position. No animation library.
- Version 1 ships no raster images for the scenes.
- Work happens on a branch and reaches `main` through pull requests, as the repo already does.

## 6. Approaches considered

**How much spectacle**

| | What it is | Trade-off |
|---|---|---|
| A. Full 3D | A 3D scene the visitor moves through | Biggest wow. Weeks per design, slow on ordinary phones, hides the CV |
| **B. Scroll-driven illustrated journey** | Layered 2D artwork animated by scroll, CV in themed panels after it | Most of the wow, fast on phones, fills itself from the profile file. Flatter than rendered 3D footage |
| C. Themed page with small animations | Roughly what the medical theme is today | Cheapest. Nobody says "I want that" |

Yaba picked **B** and approved the prototype built to test it.

**One scene or one per role**

| | Trade-off |
|---|---|
| One take-off scene for every aviation role, with different labels | Least work. A take-off does not tell a cargo specialist's or a technician's story |
| **One scene per role, shared career log** | Each profession sees itself. Four scenes to draw, but everything below the scene is built once |

Yaba picked **one scene per role**, and asked for all four to be built, one at a time, ahead of his pitch trip.

**One repo or one per field**

Kept as **one repo**. Doctors and aviation share the engine (profile format, checks, customer scripts, deployment). Two repos would mean every engine fix made twice.

## 7. The design

### 7.1 Shape of every aviation page

1. **Opening scene**, pinned for about five screen heights of scrolling. It starts on an identity card carrying the person's name and role, plays one journey, and ends on the page's paper white so the hand-over to the CV has no seam.
2. **Career log**, an ordinary scrolling page in flight wording.

### 7.2 The four scenes

| Preset | For | Identity card | Journey | Ends on |
|---|---|---|---|---|
| `aviation-pilot` | Pilots | Boarding pass | Gate before dawn, take-off roll, rotation, climb through cloud, cruise | Cloud deck |
| `aviation-cargo` | Supply chain, cargo, logistics | Air waybill label on a cargo container | Warehouse at night, container towed across the apron at dawn, lifted to the freighter's cargo door, door closes, aircraft departs | Daylight sky |
| `aviation-hangar` | Technicians, maintenance engineers | Task card on a clipboard | Dark hangar, doors slide open, inspection light travels along an aircraft with panels open, panels close one by one, "released to service" stamp, aircraft towed into daylight | Daylight through the doors |
| `aviation-cabin` | Cabin crew | Crew ID badge | Dim cabin looking down the aisle, cabin lighting comes up, window shades rise row by row onto dawn, the view moves to a window and out into the sky | Sky |

The pilot scene is specified by the approved prototype, frame by frame:

| Scroll | Phase label | What happens |
|---|---|---|
| 0 to 10% | At gate | Pre-dawn tarmac, aircraft in silhouette, stars, boarding pass, hint to scroll |
| 10 to 44% | Take-off roll | The pass tears away. Runway lights streak past. Ground speed climbs |
| 44 to 54% | Rotate | The nose lifts. Dawn colour arrives |
| 54 to 88% | Climb | Ground drops away, gear retracts, cloud layers pass, brief whiteout, daylight. Altitude climbs |
| 88 to 100% | Cruise | Aircraft levels above a white cloud deck. The person's tagline is the headline |

The other three scenes are specified here only as concepts. **Each one gets its own throwaway prototype, and Yaba approves it, before it is built into the repo.** The hangar and cabin interiors are the hardest to draw well in code, so their prototypes carry the most risk.

### 7.3 Career log (shared)

| Block | Filled from |
|---|---|
| Key numbers as instrument dials | `metrics` (up to four as dials, the rest as a plain row) |
| Experience as a route of numbered waypoints, newest first | `experience` |
| Selected work | `projects` (hidden when empty) |
| Skills and credentials | `competencies`, `education` |
| Contact | `contact.links`, `contact.email`, `contact.note` |

Blocks follow `theme.sectionOrder`; a block left out of that list is not shown. Each preset supplies its own headings for these blocks (for example "Route flown" for pilots, "Shipments and stations" for cargo, "Tech log" for the hangar).

### 7.4 Where every word comes from

| On screen | Source |
|---|---|
| Name and role on the identity card | `profile.name`, `profile.role` |
| Card "From" and "To" | Oldest and newest `experience` entries (role and start year) |
| Two further card fields | First two `metrics` |
| Card corner label | `profile.location` |
| Closing headline and line of each scene | `profile.tagline`, first paragraph of `profile.summary` |
| Readouts and phase labels inside a scene | Fixed by the theme. They are scenery and identical for everyone |
| Waypoint labels | Generated: `WPT 01` for the oldest role, counting up |

The prototype's hand-written waypoint names and its "Ten years in the air" headline are dropped, because nothing in a profile file could produce them.

### 7.5 When the show cannot run

- **Reduced motion setting on, or JavaScript fails:** the scene is not pinned. The visitor sees its first frame with the identity card, then the log.
- **Print or save as PDF:** the scene is hidden and the identity card details print as a plain header above the log.
- **First frame and link previews:** the first frame with the name on the identity card.

### 7.6 Colour and type

Each scene is one visual world moving from dark to daylight, so `theme.mode` is ignored for these presets. The family shares one type pairing (a wide grotesque for display, monospace for labels) and one amber accent, which `theme.accentColor` replaces when a customer sets one.

### 7.7 How it fits the repo

- Four new presets, registered everywhere presets are listed (profile schema, theme renderer, font map, validate script, new-client script, schema doc, README table).
- One family renderer, `src/themes/AviationFamily.astro`, which picks the scene and the headings from the preset.
- Parts in `src/packs/aviation/`: one folder per scene, plus the shared log, identity card, dial and heading sets.
- One made-up sample client per preset (`_demo-pilot`, `_demo-cargo`, `_demo-technician`, `_demo-cabin`), plus showcase entries under a new "Aviation" category.
- Real client folders are added as their details arrive, starting with Yaba's sister on `aviation-cargo`.

### 7.8 Build order

Each step is its own pull request and ends with Yaba looking at it on his phone.

1. Shared foundation and `aviation-pilot` (already prototyped).
2. `aviation-cargo` prototype, approval, build. Sister's site follows when her details arrive.
3. `aviation-hangar` prototype, approval, build.
4. `aviation-cabin` prototype, approval, build.
5. Pitch kit: the aviation showcase live on a link, with all four demos.

### 7.9 How we know it works

- `npm run validate` and `npm run build` pass for the new demos and all existing clients.
- For each scene, screenshots at fixed scroll positions at phone and desktop widths match its approved prototype, with no text overlapping the artwork.
- Each page is checked with reduced motion on, with JavaScript off, and in print preview.

## 8. Calls made by Claude, open to correction

1. Preset names as in 7.2.
2. Dials show the number with tick marks and no proportional fill. The prototype's partly filled rings implied a scale that does not exist.
3. No contact form on these themes.
4. No light/dark switch on these themes.
5. The existing `interactiveMap.kind: "aviation"` option in the schema is left alone and not used.
6. Build order: pilot, cargo, hangar, cabin. Cabin is last because it is the hardest to draw and has no named customer yet.

## 9. Open with Yaba

- The date of the trip, which sets how much polish each scene can get.
- His sister's CV or LinkedIn details for her site.

## 10. Left to the builder

File and component boundaries inside the pack, exact easing and timing values (start from the prototype's), heading wording per preset, and the sample profiles' invented details.

## 11. Later, each as its own design

- A signature moment for the medical theme (a heartbeat line that draws down the page).
- Publishing Dr. Tinsae's site.
- Prices and pitch wording for doctors and aviation staff.
- Moving customer profiles out of the public repo before paying customers arrive.
- Richer scene artwork.
