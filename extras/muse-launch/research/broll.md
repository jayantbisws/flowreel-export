# B-roll research: publicfootagearchive.com

Checked 17-18 December 2026. No video files were saved. To learn the size and frame rate, I read only the file headers of about 17 sample clips. I also looked at the small still images the site shows for each clip.

---

## 1. What the site is

- **Name:** "Public Footage". The site describes itself as a way to search US government film by what is in the picture.
- **Who runs it:** Nobody is named. The home page credits read "Public Works presents… from the vaults of the National Archives", but there is no about page, contact, company name or owner. The domain was registered on **9 December 2026** (about a week before this check) through GoDaddy, and it runs on Cloudflare. It is a brand-new site from an unknown operator.
- **Where the footage comes from:** It is not user uploads. Every clip is cut from old US government films held by the **US National Archives (NARA)**. The digital copies come from **archive.org** (the "FedFlix" / US government films collections). Each clip links back to its archive.org item and its National Archives catalog record.
- **Size:** 3,782 shots. They come from 20 named films plus a large set of loose "Library Stock Shot" reels from the US Information Agency.
- **Three collections:**
  - **Stock shots:** US Information Agency stock reels, 1930s-40s, 35 mm, black-and-white. These include shots from Pare Lorentz's *The River* (1938), *Ecce Homo* (1939, never finished), *Hymn of the Nations* (1944, with Arturo Toscanini), and Office of War Information (OWI) films such as *Women in Defense* and *Meat Rationing*.
  - **Spies:** Cold War counter-intelligence training films from 1956-1974, made by the Department of Defense, the Army and the CIA, plus some made by contractors.
  - **Iron Curtain:** Berlin in 1946 and 1961, the Hungarian refugee airlift in 1956, and Soviet ships and trawlers.

## 2. Licence and terms of use

**There is no terms page.** `/terms`, `/about`, `/license`, `/legal` and `/privacy` all return "not found", and robots.txt holds only Cloudflare's standard comment text. Everything the site says about rights comes from these places:

- **The tagline on the home page** (https://publicfootagearchive.com/): "free to cut and use".
- **The credits on each shot** (the "Credits" button on a shot page, from `/api/shot`). There is a **Rights** field. The visible popover shows either *US government work* or *Made for the US government*. Underneath, the data marks every shot as public domain, a work of the US government. Each shot also lists the National Archives record number, the archive.org link, the film gauge and whether it is colour.
- **The site asks for no credit**, and it sets no rules about people, logos or editorial-only use. It simply says nothing on those points.

**What that means in practice** (this is not legal advice; Meta's legal team should clear the final picks):

- **Films made by federal employees are public domain in the US.** You can use them commercially, and no credit is legally needed. This covers most of the stock-shot reels and the Army, Navy, Air Force, DoD and CIA films.
- **The National Archives is more careful than the site.** Its catalog marks every one of these records "Use restriction: Restricted - Possibly".
  - For films made by **contractors**, NARA's note says "Some or all of this material may be restricted by copyright or other intellectual property right restrictions" (catalog.archives.gov/id/653857). This applies to *The Case of Comrade T* (made by Warner-Pathe) and *Small Town Espionage* (made by Sandia Corporation). The site still labels them public domain.
  - **Two sources carry NARA's specific "Copyright" flag:** *Berlin Documentary* (1961) and stock-shot **reel 872**.
  - The US Information Agency stock reels carry a note about Public Law 101-246. That law allowed these films to be shown in the US 12 years after they were made, so it is no longer a barrier for 1930s-40s footage.
  - Treat the contractor films and the copyright-flagged sources as **"probably fine, but needs a check"**. Treat the stock-shot reels made by government agencies as the safest picks.
- **The site's rights label is not the final word.** The site is anonymous and new, so it gives you no licence of its own. Your right to use the footage comes from its public-domain status. For each clip, keep the National Archives record number and the archive.org link in a clearance log.
- **People, logos and endorsement:** Public domain covers copyright only.
  - **People:** Using a recognisable person in an advert can raise "right of publicity" problems. This matters most for famous people. **Toscanini appears throughout the *Hymn of the Nations* reels.**
  - **Logos:** Brand logos in the frame are still trademarks.
  - **Endorsement:** Do not let military or CIA uniforms, badges or seals suggest that the government endorses Muse.
- **The clips have no sound,** so there are no music or narration rights to worry about. (*The River*'s score, for example, is a separate work.)
- **A tone risk for Meta:** The "Spies" collection is about watching people, hidden cameras and secret papers stamped SECRET. In an advert for a Meta AI agent, that imagery could invite privacy jokes or criticism. The list below favours the stock-shot reels for this reason.

## 3. How downloads work

- **No sign-in and no account.** Every shot page has a "Download" button that points straight to an MP4 file:
  - **Full-quality file:** `https://publicfootagearchive.com/download/<shot-id>`. It downloads as a file with a readable name, such as `the-case-of-comrade-t-1956-shot-10020.mp4`.
  - **Small preview:** `https://publicfootagearchive.com/media/<shot-id>.mp4` (about 0.5 Mbps), plus a still image at `/media/<shot-id>.jpg`.
- **Format:** MP4 (H.264), **video only, no audio**. The worn-TV look on the website is a browser effect; the downloaded files are plain.
- **Picture size and frame rate (checked on sample files):**
  - **Stock-shot reels (35 mm): 1440×1072 at 24 fps**, about 6-8 Mbps. The archive.org source is a 1080p scan with black bars at the sides, so this is close to the best version online.
  - **Spies and Iron Curtain films (16 mm, from DVD-quality copies): about 612-618 × 456-460 at 23.976 fps**, about 4-7 Mbps. The archive.org originals are only 640×480. These clips will look soft in a 1080p or 4K film, so use them small or as texture.
  - **All clips are close to 4:3 shape.** A 16:9 or 9:16 film will need a crop or a frame around them.
- **Colour:** Mostly black-and-white. A few films are colour: *Comrade T* (1956), *Small Town Espionage* (1960), *The Corona Story* (1972), and the Soviet ships and trawler films. Their colours have faded and shifted, so expect magenta or teal casts.
- **Era:** All archival, from the 1930s to the 1970s. There is nothing modern.
- **File sizes:** About 0.4-1 MB per second of footage. Shots run from about 1 second to several minutes.

## 4. Categories and how to search

- **Collections:** All, Stock shots (`stock-shots`), Spies (`spies`), Iron Curtain (`iron-curtain`).
- **How search works:** Type a plain-English description of the picture, like "woman typing at a desk". Each shot has a computer-written caption, and search matches against it. One search returns up to about 96 shots, with no further pages. Opening a shot also shows about 36 similar shots.
- **Web addresses:**
  - Search: `https://publicfootagearchive.com/search/?q=hands+typing`
  - Search one collection: `https://publicfootagearchive.com/search/?in=stock-shots&q=kitchen`
  - Open one shot: `https://publicfootagearchive.com/search/?shot=<shot-id>`
  - Data behind the site (JSON): `/api/search?in=<collection>&q=<words>`, `/api/shot?in=&id=<shot-id>` (gives credits, rights and source links), and `/data/films.json` (the list of films).
- **Tip:** Searching inside `stock-shots` gives the sharper 1440×1072 clips.

## 5. Candidate clips for the Muse story, best first

**How to read the table**
- **Page** = `https://publicfootagearchive.com/search/?shot=<id>`
- **File** = `https://publicfootagearchive.com/download/<id>`
- **Size:**
  - "HD" = 1440×1072 at 24 fps, 35 mm stock reel.
  - "SD" = about 616×458 at 23.976 fps.
  - Sizes marked ✓ were measured from the file header. The rest share the same transfer as their measured film.
- **Length** is the clip length the site gives.
- **Colour:** B&W unless marked.
- **Story stage:**
  - BUSY = the overload before Muse
  - HANDOFF = Muse takes over
  - RELIEF
  - HOME
  - TRAVEL
  - CITY
  - NATURE
  - MAKE = creative work
  - TIME

| # | Story stage | Shot ID (page / file) | Length | Size | Colour | What you see | Source and flags |
|---|---|---|---|---|---|---|---|
| 1 | BUSY | [991-632](https://publicfootagearchive.com/search/?shot=991-632) · [file](https://publicfootagearchive.com/download/991-632) | 15.7s | HD | B&W | An older man at a desk buried in papers while a woman keeps handing him more. The perfect "it never stops" shot. | OWI *Women in Defense* reel. Person not identified. |
| 2 | HANDOFF | [763-580](https://publicfootagearchive.com/search/?shot=763-580) · [file](https://publicfootagearchive.com/download/763-580) | 3.1s | HD ✓ | B&W | A hand presses a RUN button on a metal control panel. | *Ecce Homo* reel. Clean. |
| 3 | HANDOFF | [radar-19363](https://publicfootagearchive.com/search/?shot=radar-19363) · [file](https://publicfootagearchive.com/download/radar-19363) | 1.8s | SD ✓ | B&W | A finger flips a switch on a panel marked MASTER, with AUTO above and MANUAL below. "Muse, take it from here." | Army, 1962. Very short. |
| 4 | TIME | [986-5982](https://publicfootagearchive.com/search/?shot=986-5982) · [file](https://publicfootagearchive.com/download/986-5982) | 3.8s | HD ✓ | B&W | A row of wall clocks above cards reading G.M.T., New York, Hawaii, Tokyo. | Reel 986 is probably *Hymn of the Nations* newsroom footage. No people. |
| 5 | BUSY | [comrade-t-10020](https://publicfootagearchive.com/search/?shot=comrade-t-10020) · [file](https://publicfootagearchive.com/download/comrade-t-10020) | 24.2s | SD ✓ | **Colour** | A woman types, then sorts and stamps papers at a wooden desk. | Made by Warner-Pathe for the DoD (contractor), so NARA notes possible copyright. Check. |
| 6 | BUSY | [998-1630](https://publicfootagearchive.com/search/?shot=998-1630) · [file](https://publicfootagearchive.com/download/998-1630) | 25.7s | HD ✓ | B&W | A woman on the phone at a desk by a tall window, with the Manhattan skyline behind her. | OWI *Women in Defense*. The Empire State Building is in the skyline, which is usually fine as background. |
| 7 | BUSY | [disclosure-458](https://publicfootagearchive.com/search/?shot=disclosure-458) · [file](https://publicfootagearchive.com/download/disclosure-458) | 15.6s | SD ✓ | B&W | A man on the phone at a desk covered in newspapers. The camera pushes in on his tense face. | DoD, 1965. Newspaper headlines may be readable. Spy-film context. |
| 8 | RELIEF | [91-5823](https://publicfootagearchive.com/search/?shot=91-5823) · [file](https://publicfootagearchive.com/download/91-5823) | 12.1s | HD ✓ | B&W | An older farmer wipes his eye with a cloth, then lowers his hand and looks up at the sky. | OWI reel. Clean. |
| 9 | RELIEF | [91-5789](https://publicfootagearchive.com/search/?shot=91-5789) · [file](https://publicfootagearchive.com/download/91-5789) | 3.4s | HD | B&W | The same kind of man, with a wide, toothy smile, looking up. | OWI reel. Clean. |
| 10 | RELIEF | [small-town-355](https://publicfootagearchive.com/search/?shot=small-town-355) · [file](https://publicfootagearchive.com/download/small-town-355) | 11.4s | SD ✓ | **Colour** | A young woman laughs openly at a soda counter. | Made by Sandia Corporation (contractor), so NARA notes possible copyright. Edge of a jukebox in frame. |
| 11 | TIME | [survey-report-9641](https://publicfootagearchive.com/search/?shot=survey-report-9641) · [file](https://publicfootagearchive.com/download/survey-report-9641) | 5.8s | SD | B&W | A finger taps an October wall calendar and circles the 25th. | Army, 1963. Clean. |
| 12 | BUSY | [986-5330](https://publicfootagearchive.com/search/?shot=986-5330) · [file](https://publicfootagearchive.com/download/986-5330) | 20.3s | HD | B&W | Rows of chattering teletype printers, then a newsroom under wall clocks. | Reel 986. Check the machines for maker nameplates. |
| 13 | BUSY | [corona-24014](https://publicfootagearchive.com/search/?shot=corona-24014) · [file](https://publicfootagearchive.com/download/corona-24014) | 13.6s | SD | **Colour** | Operators on phones at a long curved console under big wall screens. A modern take on the switchboard. | CIA, 1972. Colours are faded. |
| 14 | BUSY | [disclosure-4640](https://publicfootagearchive.com/search/?shot=disclosure-4640) · [file](https://publicfootagearchive.com/download/disclosure-4640) | 8s | SD | B&W | Hands write in a big handwritten ledger. | DoD, 1965. Clean. |
| 15 | BUSY | [998-1898](https://publicfootagearchive.com/search/?shot=998-1898) · [file](https://publicfootagearchive.com/download/998-1898) | 11.2s | HD | B&W | A tired office worker rests their head on one hand at a window with a city skyline. | OWI *Women in Defense*. The caption says "young man" but the still looks like the woman from #6. Preview first. |
| 16 | BUSY | [comrade-t-4034](https://publicfootagearchive.com/search/?shot=comrade-t-4034) · [file](https://publicfootagearchive.com/download/comrade-t-4034) | 14.2s | SD | **Colour** | A man feeds cards into a huge office machine with rows of keys. | Contractor film, needs a check. |
| 17 | HOME | [741-226](https://publicfootagearchive.com/search/?shot=741-226) · [file](https://publicfootagearchive.com/download/741-226) | 14.8s | HD ✓ | B&W | A woman in an apron mixes a bowl, then turns to the oven in a bright 1940s kitchen. | OWI *Meat Rationing* reel. Clean. |
| 18 | HOME | [741-2805](https://publicfootagearchive.com/search/?shot=741-2805) · [file](https://publicfootagearchive.com/download/741-2805) | 11.4s | HD | B&W | The same kitchen. She measures ingredients, then glances up toward the camera. | Clean. |
| 19 | HOME | [berlin-6069](https://publicfootagearchive.com/search/?shot=berlin-6069) · [file](https://publicfootagearchive.com/download/berlin-6069) | 3.2s | SD | B&W | A man holds a baby while a smiling woman and a small boy look on. | Air Force, 1961. **NARA flags *Berlin Documentary* as "Copyright".** The man is in uniform. |
| 20 | RELIEF | [comrade-t-6670](https://publicfootagearchive.com/search/?shot=comrade-t-6670) · [file](https://publicfootagearchive.com/download/comrade-t-6670) | 10.8s | SD | **Colour** | A smiling woman in a yellow scarf looks up and waves a handkerchief at a window. | Contractor film, needs a check. |
| 21 | HOME | [corona-28239](https://publicfootagearchive.com/search/?shot=corona-28239) · [file](https://publicfootagearchive.com/download/corona-28239) | 7.1s | SD | **Colour** | Brick townhouses at dusk with one upstairs window glowing warm. "Someone's home on time." | CIA, 1972. Strong magenta cast that needs a grade. |
| 22 | RELIEF | [872-5892](https://publicfootagearchive.com/search/?shot=872-5892) · [file](https://publicfootagearchive.com/download/872-5892) | 17.6s | HD | B&W | Seen from above, a crowd of workers streams out through a doorway marked OUT. | *Ecce Homo* reel. **NARA flags reel 872 as "Copyright".** Check. |
| 23 | CITY | [berlin-7129](https://publicfootagearchive.com/search/?shot=berlin-7129) · [file](https://publicfootagearchive.com/download/berlin-7129) | 25s | SD ✓ | B&W | Crowds in winter coats pass lit shop windows at dusk. | *Berlin Documentary* (copyright flag). Shop signs show. |
| 24 | CITY | [berlin-8381](https://publicfootagearchive.com/search/?shot=berlin-8381) · [file](https://publicfootagearchive.com/download/berlin-8381) | 20s | SD | B&W | A tram rolls down a wide city street at dusk. | *Berlin Documentary* (copyright flag). Store signs show. |
| 25 | TRAVEL | [912-3577](https://publicfootagearchive.com/search/?shot=912-3577) · [file](https://publicfootagearchive.com/download/912-3577) | 40.8s | HD | B&W | A straight empty road runs to the horizon between cornfields. | *Ecce Homo* reel. Clean. |
| 26 | TRAVEL | [998-207](https://publicfootagearchive.com/search/?shot=998-207) · [file](https://publicfootagearchive.com/download/998-207) | 51.8s | HD | B&W | Driver's-seat view: a hand on the wheel, driving an elevated road toward a suspension bridge in New York. | OWI. The dashboard radio or badge might show the car maker. Check. |
| 27 | TRAVEL | [575-516](https://publicfootagearchive.com/search/?shot=575-516) · [file](https://publicfootagearchive.com/download/575-516) | 11s | HD | B&W | Two young men lean over a big map, measuring with a ruler and pencil. | *Maxwell Field* reel (Army air training). Clean. |
| 28 | TRAVEL | [radar-19752](https://publicfootagearchive.com/search/?shot=radar-19752) · [file](https://publicfootagearchive.com/download/radar-19752) | 6s | SD | B&W | A hand pushes a pin into a road map, then the camera pulls back to show the whole map. | Army, 1962. Clean. |
| 29 | TRAVEL | [enemy-agent-3675](https://publicfootagearchive.com/search/?shot=enemy-agent-3675) · [file](https://publicfootagearchive.com/download/enemy-agent-3675) | 11.2s | SD ✓ | B&W | A four-engine airliner lifts off and climbs. | DoD, 1964. The plane is too small for any markings to show. |
| 30 | TRAVEL | [912-1845](https://publicfootagearchive.com/search/?shot=912-1845) · [file](https://publicfootagearchive.com/download/912-1845) | 7.5s | HD | B&W | A steam train blurs past telegraph poles in a flat field. | *Ecce Homo* reel. Clean. |
| 31 | NATURE | [1272-4318](https://publicfootagearchive.com/search/?shot=1272-4318) · [file](https://publicfootagearchive.com/download/1272-4318) | 26.1s | HD ✓ | B&W | The sun flares through a dark line of trees. | *The River* (1938). Clean. |
| 32 | NATURE | [1278-2040](https://publicfootagearchive.com/search/?shot=1278-2040) · [file](https://publicfootagearchive.com/download/1278-2040) | 39.6s | HD | B&W | Clouds drift across the sky with the sun glowing through. | *The River*. Clean. |
| 33 | NATURE | [847-3539](https://publicfootagearchive.com/search/?shot=847-3539) · [file](https://publicfootagearchive.com/download/847-3539) | 5s | HD | B&W | Tall grain sways in the wind against a cloudy sky. | US Film Service. Clean. |
| 34 | NATURE | [1326-3165](https://publicfootagearchive.com/search/?shot=1326-3165) · [file](https://publicfootagearchive.com/download/1326-3165) | 43.5s | HD | B&W | A white lighthouse on a pier over calm water at dusk. | US Film Service. Clean. |
| 35 | NATURE | [1326-5023](https://publicfootagearchive.com/search/?shot=1326-5023) · [file](https://publicfootagearchive.com/download/1326-5023) | 26.7s | HD | B&W | Seabirds skim low over a flat sea. | US Film Service. Clean. |
| 36 | MAKE | [980-61](https://publicfootagearchive.com/search/?shot=980-61) · [file](https://publicfootagearchive.com/download/980-61) | 85.1s | HD ✓ | B&W | Close-up of a harpist's hands plucking strings, with the orchestra soft behind. | OWI, probably *Hymn of the Nations*. **The long clip may cut to Toscanini. Use only the harp part.** |
| 37 | MAKE | [1000-4836](https://publicfootagearchive.com/search/?shot=1000-4836) · [file](https://publicfootagearchive.com/download/1000-4836) | 36.7s | HD | B&W | A hand with a pen marks notes on sheet music. | **The reel is labelled "Toscanini". These are probably his hands.** No face shows, but get it checked. |
| 38 | MAKE | [83-r1-61](https://publicfootagearchive.com/search/?shot=83-r1-61) · [file](https://publicfootagearchive.com/download/83-r1-61) | 7.3s | HD ✓ | B&W | An older draughtsman draws at a drafting table by a big bright window. | *U.S. News Review No. 3*. Clean. |
| 39 | HANDOFF | [763-1243](https://publicfootagearchive.com/search/?shot=763-1243) · [file](https://publicfootagearchive.com/download/763-1243) | 6.9s | HD | B&W | A crank wheel and gears turn on a machine. "The work happens on its own." | *Ecce Homo* reel. Clean. |
| 40 | HANDOFF | [radar-8715](https://publicfootagearchive.com/search/?shot=radar-8715) · [file](https://publicfootagearchive.com/download/radar-8715) | 13.6s | SD | B&W | A glowing radar sweep turns over rings and blips. A ready-made "agent scanning" image. | Army, 1962. Clean. |

**Other good backups** (open with `?shot=<id>`):
- **More typing:** survey-report-14987, enemy-agent-2334 (a smiling man at a typewriter)
- **More busy desks:** 991-1027 (bent over a cluttered desk), survey-report-15172 (OUT tray), survey-report-11112 (filing drawer)
- **More kitchen:** 741-450, 741-2731 (carving a roast)
- **Roads:** 681-r1-60 (curving road), 864-2390 (highway to the mountains)
- **Nature:** 1303-4150 (sunlit forest), 1373-5462 (sun glittering on a river)
- **Music:** 980-1815 (row of violinists)
- **Machines:** 763-542 (hand turns a RUN switch)

## Clips to avoid, or clear first

- **Famous people:**
  - Arturo Toscanini, a white-haired conductor and pianist, appears all through reels 1000, 1002 and 986: 1000-5656, 1000-5202, 1000-67, 1002-5186, 1002-4465, 986-91.
  - Named soloists from *Hymn of the Nations* appear in 1002-2736, 980-3441 and 1002-3946.
  - Reel 975 shows dignitaries arriving by plane. The people are not identified.
- **Brand logos and names:**
  - radar-10128 (big **IBM** letters)
  - 975-1463, 975-1583, 975-1355 (**American Airlines**)
  - 681-r1-2132 (**Buick** billboard)
  - 633-4304 (**Coca-Cola** signs)
  - special-operations-21243 (Sarotti sign)
  - berlin-7610 (Schmolke store), berlin-9153 (Leiser store)
  - enemy-agent-6311, enemy-agent-13508, disclosure-1642 (**New York Times** front page)
- **Words in the picture that carry other meanings:**
  - 986-5638 (a bulletin about Eisenhower)
  - disclosure-3348 (typed text about communist tactics)
  - any paper stamped SECRET
- **Sad or heavy background stories:**
  - Depression relief-line reels (629-*, 633-*)
  - Hungarian refugees (safe-haven-*)
  - Hungry post-war Berlin (berlin-market-*)
  - The Berlin Wall (berlin-border-*)
