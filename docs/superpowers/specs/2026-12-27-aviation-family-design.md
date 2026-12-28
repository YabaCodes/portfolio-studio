# Aviation theme family: design

Date: 2026-12-27 (revised three times the same day after Yaba's reviews; the cargo loading scene was replaced by the supply chain scene, the technician scene was specified from its prototype, and on 2026-12-28 the cabin scene was specified from its prototype)
Status: approved to build by Yaba on 2026-12-27. Build plan for step 1: `docs/superpowers/plans/2026-12-27-aviation-foundation-pilot.md`
Prototypes: `docs/superpowers/prototypes/aviation-pilot-liftoff.html` (pilot scene) and `docs/superpowers/prototypes/aviation-supply-part-journey.html` (supply chain scene) and `docs/superpowers/prototypes/aviation-hangar-check.html` (technician scene) and `docs/superpowers/prototypes/aviation-cabin-departure.html` (cabin crew scene), all approved as directions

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
- Motion uses transforms and opacity only, driven by scroll position. No animation library. One exception: the supply chain scene's globe is drawn on a canvas each frame.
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
| `aviation-supply` | Supply chain, logistics, procurement | Parts order | Aircraft grounded in a hangar at night with a "part required" marker on its engine; the view lifts to a dotted globe where the part travels from a supplier through two hubs to the home airport while a wider network of routes lights up and a clock counts down; the part arrives by cart and is fitted; the aircraft rolls out of the hangar at dawn and flies | Cloud deck |
| `aviation-hangar` | Technicians, maintenance engineers | Task card | Dark hangar at the start of a shift, lamps come on one by one, the view walks along the aircraft while four open panels are inspected and closed, a "released to service" stamp lands signed with the person's name, a tug tows the aircraft out into the dawn | Cloud deck |
| `aviation-cabin` | Cabin crew | Crew ID | Dark empty cabin seen from the side, cabin lighting comes up, the view walks up the aisle as passengers board, bins close and window shades rise onto the dawn, the front door is armed, the cabin tilts for take-off and the view pushes through a window into the sky | Cloud deck |

The pilot scene is specified by the approved prototype, frame by frame:

| Scroll | Phase label | What happens |
|---|---|---|
| 0 to 10% | At gate | Pre-dawn tarmac, aircraft in silhouette, stars, boarding pass, hint to scroll |
| 10 to 44% | Take-off roll | The pass tears away. Runway lights streak past. Ground speed climbs |
| 44 to 54% | Rotate | The nose lifts. Dawn colour arrives |
| 54 to 88% | Climb | Ground drops away, gear retracts, cloud layers pass, brief whiteout, daylight. Altitude climbs |
| 88 to 100% | Cruise | Aircraft levels above a white cloud deck. The person's tagline is the headline |

The supply chain scene is specified by its approved prototype:

| Scroll | Tracker step | What happens |
|---|---|---|
| 0 to 14% | Part required | Lit hangar, aircraft with a pulsing amber ring on its engine, parts order card, hint to scroll |
| 14 to 62% | In transit | The hangar sinks away and a dotted globe fades in. An amber route draws from the supplier through two hubs to the home airport, the globe turns to follow the part, further routes light up, and the clock counts down from 19:00 |
| 62 to 74% | Arrived | Back in the hangar. A crate arrives on a cart and the part lifts into the engine |
| 74 to 82% | Fitted | The ring turns green and reads "Fitted". The clock reads "On time" |
| 82 to 100% | Released | The view follows the aircraft out, so the hangar slides away and the dawn apron appears. The ground drops, the aircraft climbs away, and the person's tagline is the headline above a cloud deck |

The globe is decorative and is not a real map: its dots do not form real continents and the supplier and hubs are not real places. The home airport label is the person's `profile.location`.

Yaba has asked for this scene's animation to be refined later, with more context and realism. That refinement is a separate pass after the first build.

A cargo loading scene (a container towed to an aircraft and lifted into the hold) was prototyped first and dropped on 2026-12-27 in favour of this one.

The technician scene is specified by its approved prototype. It reuses the hangar and parked-aircraft artwork from the supply chain scene, with a longer hangar:

| Scroll | Tracker text | What happens |
|---|---|---|
| 0 to 12% | Aircraft in | Dark hangar, aircraft dimly visible, task card, hint to scroll |
| 12 to 24% | Lights on | The lamps come on one after another and the darkness lifts |
| 24 to 64% | Engine, Hydraulics, Nose gear, Avionics | The view moves from the engine to the nose. At each of four open panels an inspection light flares, the panel cover slides shut, and the amber ring becomes a green tick. A counter runs from 0/4 to 4/4 |
| 64 to 70% | Sign-off | A green "Released to service" stamp lands, with "Signed" and the person's name |
| 70 to 100% | Released | A tug arrives at the nose gear. The view follows the aircraft out, the hangar slides away, the dawn apron appears, the ground drops and the tagline is the headline above a cloud deck |

The four inspection areas, the stamp wording and the task card layout are plausible but generic. They should be checked with a working technician before this theme is sold.

The cabin crew scene is specified by its approved prototype:

| Scroll | Tracker step | What happens |
|---|---|---|
| 0 to 10% | Pre-flight | Dark, empty cabin with closed shades, crew ID card, hint to scroll |
| 10 to 24% | Cabin ready | The lighting strip comes on row by row and the darkness lifts |
| 24 to 64% | Boarding | The view moves towards the front. A wave runs ahead of it: in each row a passenger appears, then the overhead bin closes, then the window shade rises onto the dawn. A counter runs from 0/17 to 17/17 rows. At the front door the lever swings over |
| 64 to 70% | Doors armed | The door label changes from "Disarmed" to "Armed" and the seatbelt signs light |
| 70 to 100% | Airborne | The cabin tilts nose-up, clouds pass the windows, the view pushes through the last window into daylight, and the tagline is the headline above a cloud deck |

The cabin is drawn from the side, like the aircraft in the other three scenes, and not looking down the aisle as first planned: a perspective view is what code draws worst. The windows are real openings, so the sky behind the cabin shows through them.

The push through the window, and the simple shapes used for seats and passengers, are the parts most in need of polish. Crew wording (the step names, "arm doors") should be checked with working cabin crew before this theme is sold.

### 7.3 Career log (shared)

| Block | Filled from |
|---|---|
| Key numbers as instrument dials | `metrics` (up to four as dials, the rest as a plain row) |
| Experience as a route of numbered waypoints, newest first | `experience` |
| Selected work | `projects` (hidden when empty) |
| Skills and credentials | `competencies`, `education` |
| Contact | `contact.links`, `contact.email`, `contact.note` |

Blocks follow `theme.sectionOrder`; a block left out of that list is not shown. Each preset supplies its own headings for these blocks (for example "Route flown" for pilots, "Routing" for supply chain, "Tech log" for the hangar).

### 7.4 Where every word comes from

| On screen | Source |
|---|---|
| Name and role on the identity card | `profile.name`, `profile.role` |
| Card "From" and "To" | Oldest and newest `experience` entries (role and start year) |
| Two further card fields | First two `metrics` |
| Card corner label | `profile.location` |
| Closing headline and line of each scene | `profile.tagline`, first paragraph of `profile.summary` |
| Readouts and phase labels inside a scene | Fixed by the theme. They are scenery and identical for everyone |
| Waypoint labels | Generated: a prefix per preset (`WPT` for pilots, `LEG` for supply chain, `TASK` for technicians, `DUTY` for cabin crew) and `01` for the oldest role, counting up |
| Home airport label on the supply chain globe | `profile.location` |
| Signature on the technician scene's release stamp | `profile.name` |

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
- One made-up sample client per preset (`_demo-pilot`, `_demo-supply`, `_demo-technician`, `_demo-cabin`), plus showcase entries under a new "Aviation" category.
- Real client folders are added as their details arrive, starting with Yaba's sister on `aviation-supply`.

### 7.8 Build order

Each step is its own pull request and ends with Yaba looking at it on his phone.

1. Shared foundation and `aviation-pilot` (already prototyped).
2. `aviation-supply` (prototype approved). Sister's site follows when her details arrive.
3. `aviation-hangar` (prototype approved).
4. `aviation-cabin` (prototype approved).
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
6. Build order: pilot, supply chain, hangar, cabin. Cabin is last because it is the hardest to draw and has no named customer yet.
7. The supply chain scene assumes aircraft spare parts. If the first customer works in customer freight or purchasing, the hangar opening and closing change and the globe section stays.

## 9. Open with Yaba

- His sister's details for her site, to be collected with the portfolio details form. The pitch trip is in February 2027.
- Which side of supply chain his sister works on (see call 7).

## 10. Left to the builder

File and component boundaries inside the pack, exact easing and timing values (start from the prototype's), heading wording per preset, and the sample profiles' invented details.

## 11. Later, each as its own design

- A signature moment for the medical theme (a heartbeat line that draws down the page).
- Publishing Dr. Tinsae's site.
- Prices and pitch wording for doctors and aviation staff.
- Moving customer profiles out of the public repo before paying customers arrive.
- Richer scene artwork, and the refinement pass on the supply chain scene.
