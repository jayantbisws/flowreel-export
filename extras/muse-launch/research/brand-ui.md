# Muse launch film: brand and UI research

Researched 17–18 Dec 2026. Nothing was downloaded. Colours marked "sampled" were read from pixels of official images and videos in the browser, so they can be off by a few levels because of compression. Colours marked "token" come from the live muse.ai stylesheet and are exact.

---

## Short version

- **No official UI kit covers Muse or the Meta AI app.** Meta's Figma profile has a Horizon OS (VR) UI set, the Astryx design system and a "Muse" Figma *app*. That app is a connector that lets the Muse agent work inside Figma. It is not a UI kit. **You will need to rebuild the Muse UI in code.** The muse.ai site exposes its real design tokens (colours, radii, fonts), listed in section 4.
- **The Meta AI "gradient ring" is retired.** In April 2026, with the Muse Spark model, Meta replaced it with a new Meta AI symbol: about eight oval "petals" in a ring, shading from blue-violet to magenta. **Muse has its own logo,** a blue single-stroke script "m" by Jessica Hische. Muse is a separate brand from Meta AI.
- **Logos:** the only official logo download is the Meta company logo (a ZIP behind an "accept terms" checkbox). Meta has no Meta AI or Muse brand page or press-kit logo.
- **Fonts:** Optimistic (Meta's typeface; muse.ai uses "optimisticAI", "optimisticText" and "optimisticMono") is not public. Closest free options: **Wix Madefor Display/Text** (same foundry, Dalton Maag, OFL licence), **Inter**, **Figtree**.
- **Legal:** every use of the Meta logo needs Meta's approval. Meta's ad rules also say product UI must match the real product and must not be changed or animated. See section 0.

---

## 0. Legal reality check (read first)

This is not legal advice. It is what Meta's own pages say.

1. **The logo needs approval.** "All usage of the Meta logo requires approval… through the internal Brand Review process." The allowed categories include "Marketing or advertising that appears on TV or online" and "Books, plays, talk shows, TV shows and film scripts". Even these still need approval. Source: https://www.meta.com/brand/resources/meta/company-brand/
2. **Partner content needs approval too.** "Any content featuring Meta, Facebook, Instagram or WhatsApp assets requires prior approval." The page also says: don't mix identities, don't build an identity from Meta's colours or typography, and don't use "Powered by". Source: https://www.meta.com/brand/resources/meta/partnering-with-meta/
3. **Product UI shown in ads** (Meta Advertising Standards, "User interface screenshots", for ads that run on Meta platforms):
   - The UI must show how the product looks and works today.
   - The UI must not be modified, "including … adding special effects, interference or animation".
   - Single glyphs or UI pieces must not be used on their own.
   - The UI should appear inside a real device frame.
   - Brand assets must not be changed "for the purpose of special effects or animation".
   - Search entry: https://transparency.meta.com/policies/ad-standards/intellectual-property-infringement/user-interface-screenshots (the direct fetch returned 404 at the time of writing, so the quotes come from the search result).
4. **Film and TV:** the Facebook brand page says product UI and brand elements "must be accurately reflected" in film and TV. Source: https://www.meta.com/brand/resources/facebook/logo/
5. **Trademarks:** Meta's trademark list includes "Meta AI". "Muse" and "Muse Spark" were **not** listed yet. Treat them as Meta marks anyway. Source: https://www.meta.com/brand/resources/meta/our-trademarks/

**What this means for you:**
- If this is an official or commissioned film, get the assets and UI through a Meta contact and Brand Review.
- If it is a spec, concept or fan piece, label it clearly as unofficial and don't imply endorsement. Use the real logo files only with permission, and keep the redrawn UI faithful rather than invented.

---

## 1. Official Meta brand resources

### 1a. Meta Brand Resource Center
Hub: https://www.meta.com/brand (the older about.meta.com/brand/... addresses redirect to meta.com).

| Page | URL | What it offers |
|---|---|---|
| Meta company brand | https://www.meta.com/brand/resources/meta/company-brand/ | One download, **"Meta_Company-Lockup.zip"** (the Meta logo lockup). It sits behind a checkbox: "I have read and accept the applicable guidelines…". The link is a signed, expiring fbcdn address, so always get it from the page. Page last updated June 2026. |
| Partnering with Meta | https://www.meta.com/brand/resources/meta/partnering-with-meta/ | Co-branding lockups and rules |
| Our trademarks | https://www.meta.com/brand/resources/meta/our-trademarks/ | Trademark list |
| Facebook | https://www.meta.com/brand/resources/facebook/logo/ | Logo PNG plus "Facebook-Brand-Asset-Pack.zip" |
| Instagram | https://www.meta.com/brand/resources/instagram/instagram-brand/ | Own logo pack and rules |
| WhatsApp | https://www.meta.com/brand/resources/whatsapp/whatsapp-brand/ | Own logo pack and rules |
| Threads | https://www.meta.com/brand/resources/threads/ | Own logo pack and rules |
| Newsroom media gallery | https://about.facebook.com/media-gallery/ | Approved photos of offices, executives and so on |

**There is no Meta AI, Muse, Horizon or Quest page** in the Brand Resource Center.

### 1b. Meta logo rules (company-brand page)

- **Variations:** four colour versions. Use **Primary** whenever possible. Use **Mono** only "in low reproduction environments".
- **Sampled from the page's official images:**
  - Symbol: blue gradient **#0081FB → #0064E0** (sampled #0081F9 and #0064E0).
  - Wordmark: **#1C2B33** (sampled #1C2A33).
  - Light background on the page: #F1F5F8.
  - The four versions: primary on light; primary on dark (#1C2A33 background, white wordmark); mono #1C2A33; mono white.
- **Minimum size:** measured by symbol height, never below **12px / 5mm**.
- **Clear space:** **twice the symbol height** on all sides.
- **Not allowed:**
  - Using the Meta logo to stand for Facebook.
  - Registering or claiming the marks (in names, usernames or domains).
  - Anything confusingly similar to or diluting the marks.
  - Use against Meta's Terms of Service or Community Standards.
  - Meta can revoke permission at any time.
- **From the partnering page:**
  - Co-brand lockups use a hairline 1/50 h thick and 1.5 h tall.
  - Credit lines are set in **Optimistic Regular, sentence case**.
  - Don't scale one logo against the other or mix lockup types.
  - Don't make hybrid identities, and don't use "Powered by".
- **For comparison, the Facebook logo's don'ts:** no recolouring, no 3D, outlines or drop shadows, no "f" on its own, no home-made wordmark. Clear space is 1/4 of the logo width.

### 1c. Meta AI logo (the gradient ring)

- **Status:** the ring was replaced around **8 April 2026**, alongside "Introducing Muse Spark".
  - Meta's announcement says the Meta AI app and meta.ai got "a new look".
  - Blick and 1000logos describe the new mark as purple/magenta dots or ovals arranged like a blossom. Daring Fireball still shows the Meta AI logo in Sept 2026.
- **Official source for the new mark:** the newsroom header GIF, captioned "Meta AI logo animation".
  - URL: https://about.fb.com/wp-content/uploads/2026/04/Introducing-Muse-Spark_Header.gif
  - 1920×1080, 247 frames, on black.
  - The petals bloom in, the colours shift from blue-violet to magenta, then it resolves to a white "Meta AI" lockup.
  - By my pixel trace it has about eight oval petals around an empty centre.
  - Article: https://about.fb.com/news/2026/04/introducing-muse-spark-meta-superintelligence-labs-first-model-built-to-prioritize-people/
- **No official Meta AI logo file or usage rules** are published anywhere I could find. Each newsroom article has a "DOWNLOAD ALL IMAGES" link. The Muse Spark one is https://about.fb.com/wp-admin/admin-post.php?action=pmz_download&post_id=47789&pmz_nonce=21d9f421ce (not opened). Whether it contains a logo file is unknown.
- **Old ring, unofficial values only:** brandcolorcode.com lists #71F6D2 / #0DACF1 / #F5A3E0 (https://www.brandcolorcode.com/meta-ai). These are not verified.

### 1d. Muse logo (the brand your film is actually about)

- **Shape:** a single-stroke, brush/script lowercase **"m"**. Designed by **Jessica Hische** with Meta's team.
  - Daring Fireball: https://daringfireball.net/linked/2026/09/22/meta-muse-hische
  - Dieline: https://thedieline.com/jessica-hische-metas-muse-and-the-ethical-landmines-of-design/
  - Hische said she studied Meta's infinity-loop logo so the Muse mark would feel part of the same family.
- **Official vector, served by muse.ai:** https://muse.ai/images/landing/brand/muse-logo.svg (100×100, one path, viewed but not saved). It has a linear gradient running diagonally from bottom-right to top-left:
  - **#0082FB** at 25%
  - **#0064E0** at 70%
  - **#0040DC** at 100%
  - It also carries display-P3 equivalents.
- **App icon:** a white rounded square with the blue "m". In the sizzle film's end card the "m" samples at about #0066DC.
- **No Muse brand guidelines or press kit** exist publicly. The Muse launch article's "Download all images" link is https://about.fb.com/wp-admin/admin-post.php?action=pmz_download&post_id=50106&pmz_nonce=16996d82fc (not opened).

---

## 2. Official Figma UI kits from Meta

### Meta's official Figma profile: https://www.figma.com/@meta
It has 1.4k followers, has been a member since 2020, and shows 5 resources.

| Resource | URL | What it covers | Licence | Login |
|---|---|---|---|---|
| **Muse** (Figma *App*, tag "MCP clients") | https://www.figma.com/community/app/1685016534671412042/muse | Not a UI kit. It connects your Muse agent to Figma. 37.3k users; version 3 dated 6 Oct 2026. Support: genai-pe@meta.com | "Community Free Resource License" | Needs Figma login plus a Muse account to use |
| **Astryx Library (Community)** | https://www.figma.com/community/file/1659998707120781098/astryx-library-community | Meta's open-source design system (beta): 150+ components, themes, dark mode, templates. Code is MIT at https://github.com/facebook/astryx; docs at https://astryx.atmeta.com. Themes: neutral, butter, chocolate, matcha, stone, gothic, y2k. **Generic, not Muse or Meta AI styling.** | CC BY 4.0 (Figma file) | Page viewable logged out; duplicating needs a free Figma account |
| **Meta Horizon OS UI Set** (Reality Labs Design System) | https://www.figma.com/community/file/1509641173090552632/meta-horizon-os-ui-set | VR/MR UI components (buttons, panels, themes) for Quest; matches the Unity ISDK and Spatial SDK UI sets | Page says CC BY 4.0, **and** says use is subject to the Meta Platforms Technologies SDK License Agreement | Free Figma account to open or duplicate |
| Meta Horizon OS UI Set (deprecated 5.28.25) | https://www.figma.com/community/file/1425877250001997196/meta-horizon-os-ui-set-deprecated-5-28-25 | Older version of the above | CC BY 4.0 plus Meta SDK License | Same |
| Origami Pasteboard (plugin) | https://www.figma.com/community/plugin/832268423801619787/origami-pasteboard | Copies layers from Figma to Origami Studio | – | Figma account |

Horizon docs that link the Figma files:
- https://developers.meta.com/horizon/design/fonts-icons/
- https://developers.meta.com/horizon/documentation/unity/unity-isdk-uiset/

### Other profiles I checked
- **@whatsapp** (https://www.figma.com/@whatsapp): the real WhatsApp profile, but it has no public files.
- **@instagram**: an unrelated user ("StoreWith").
- **@messenger**: an unrelated user.
- **@oculus**: empty.
- **@metadesign**: "MetaDesign", unrelated and empty.
- **@facebook**, **@metaai**, **@metahorizon**: 404.
- Figma Community searches for "meta ai" and "meta muse" found no Meta-published kit.

### Unofficial but useful
- **"WhatsApp Screens 2025 with Meta AI – UI for iOS"** by Simone Giannangeli: https://www.figma.com/community/file/1371557934947420911/whatsapp-screens-2025-with-meta-ai-ui-for-ios
  - CC BY 4.0, 32.4k users, last updated about 2 years ago.
  - Has light/dark variables and WhatsApp chat components, including old-style (ring-era) Meta AI states.
  - Community-made and out of date for Muse.

### Bottom line
**No official Figma kit covers Muse, the Muse app, the Meta AI app, or Meta AI inside WhatsApp, Instagram or Facebook.** Rebuild the needed Muse screens in code from the tokens and references below.

---

## 3. Meta's typefaces

- **The family:** **Optimistic** (Optimistic Display and Optimistic Text). Secondary sources say Dalton Maag designed it for Meta after the 2021 rebrand.
- **Where it shows up:**
  - Meta's Horizon design docs: "Optimistic Display for anything on the device and in the mobile companion app". No download and no licence are given.
  - meta.com headings use `font-family: Optimistic`.
  - The muse.ai stylesheet defines:
    - `--font-optimistic: "optimisticAI"` (display and UI; looks like a special "AI" cut)
    - `--font-optimistic-text: "optimisticText"`
    - `--font-optimistic-mono: "optimisticMono"`
    - `--font-hatch-letter-caveat: "hatchLetterCaveat"` (a handwriting face; the name suggests it is based on Caveat). "Hatch" is the internal code name for Muse throughout the CSS.
- **Is it available?** No. It is not on Google Fonts or Adobe Fonts, and Meta has published no licence. Webfont files loaded by meta.com or muse.ai are licensed to Meta. Don't extract or reuse them.
- **Closest free alternatives** (all OFL licence; my picks by eye, so check against specimens):
  1. **Wix Madefor Display + Wix Madefor Text.** Also by Dalton Maag, with the same Display/Text split and a friendly, open grotesque feel. https://fonts.google.com/specimen/Wix+Madefor+Display and https://fonts.google.com/specimen/Wix+Madefor+Text
  2. **Inter / Inter Display.** A neutral UI sans that is very close in UI text sizes.
  3. **Figtree.** Rounder and warmer, good for large display lines like "Done!".
  4. Others to try: Instrument Sans, Plus Jakarta Sans.
  5. Mono: JetBrains Mono or IBM Plex Mono. Handwriting: **Caveat** (Google Fonts).
- **Style notes from the official film:** set in regular/medium weight, in sentence case. Lines are short and centred, with large tight tracking (`--tracking-platform-hero: -0.6px`).

---

## 4. The Muse UI in detail

### 4a. Best official visual sources

| Source | URL | What it shows |
|---|---|---|
| Launch article (8 Sep 2026) | https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/ | 5 MP4s: `Introducing-Muse_Sizzle-Video.mp4` (82.6 s, 1920×1080), `Muse_FieldTrip.mp4`, `Muse_Japan.mp4`, `Muse_Relationships.mp4`, `Muse_Shopping.mp4`, all under https://about.fb.com/wp-content/uploads/2026/09/ |
| "How we designed Muse" blog | https://muse.ai/blog/how-we-designed-muse | Official screens: status/activity view, Goals, checkout approval card, Ideas, artifact cards, the "Veda" avatar |
| muse.ai landing page | https://muse.ai/ | Large dark-mode illustrations (chat with live browser card, chat beside WhatsApp, controls, security) and the avatar loop videos `/videos/avatars/hatch_connecting.mp4` and `/videos/avatars/hatch_working.mp4` |
| App Store listing | https://apps.apple.com/us/app/muse-from-meta/id6760173601 | 6 official light-mode screenshots: chat with a PDF artifact, checkout approval, browser seat-picker, Connectors, Ideas, business growth plan |
| Spaces article (6 Nov 2026) | https://about.fb.com/news/2026/11/introducing-spaces-customize-muse-app/ | Videos `…/2026/11/Design-the-Muse-App_Just-for-You_Header.mp4` and `…/2026/11/01_Design-the-Muse-App_Just-for-You.mp4` |
| YouTube: "Introducing Muse: your personal AI agent" (channel: Muse) | https://www.youtube.com/watch?v=We8BTITLvb4 | Same sizzle film, 1:22 |
| YouTube: "Take the full tour of Muse, Meta's personal AI agent." (channel: Muse; Alex Cornell, product design lead) | https://www.youtube.com/watch?v=wHn0hTjvFoo | Full product walkthrough |
| How I AI episode "Muse gets AI agent UX right" (third party, with the designer) | https://youtu.be/4TOLm1g-gCE | Design reasoning and demos |
| Meta AI app redesign (Apr 2026) | https://about.fb.com/news/2026/04/introducing-muse-spark-meta-superintelligence-labs-first-model-built-to-prioritize-people/ | GIFs: `01_Subagent-1.gif`, `03_Shopping.gif`, `04_Search.gif`, the JPG `02_Nutrition_14081f.jpg`, and the voice MP4s (May 2026) |

The fbcdn image addresses on muse.ai and in the blog are signed and expire. Link to the pages, not the image files.

### 4b. Exact design tokens (live muse.ai CSS; the app and web share the "hatch" system)

**Neutrals: the `ai-gray` scale**

| Token | Hex | Token | Hex |
|---|---|---|---|
| 025 | #FAFAFA | 600 | #717477 |
| 050 | #F3F4F5 | 650 | #686A6E |
| 075 | #EEEFF0 | 700 | #5C5E61 |
| 100 | #E9EAEB | 750 | #525456 |
| 150 | #E0E2E4 | 800 | #4B4D4F |
| 200 | #D1D3D5 | 850 | #454548 |
| 250 | #C4C6C9 | 900 | #383B3D |
| 300 | #B5B7BB | 950 | #323435 |
| 350 | #ACAFB2 | 1000 | #28292B |
| 400 | #A1A4A8 | 1050 | #1F1F20 |
| 450 | #989B9E | 1075 | #181819 |
| 500 | #8F9296 | 1100 | #111112 |
| 550 | #818487 | | |

Off-white is #FCFCFC.

**Blue scale**

| Token | Hex | Token | Hex |
|---|---|---|---|
| 050 | #E6F7FF | 500 | #1793FF |
| 100 | #CBF1FF | 550 | #007FFD |
| 200 | #98DCFF | 600 | #006EE4 |
| 300 | #68BFFF | **650** | **#0064D4** (accent, light mode) |
| 400 | #43A9FF | 700 | #0058BE |
| | | 800 | #00489D |
| | | 1000 | #002659 |

**Light theme (`:root` / `.light`)**
- Backgrounds:
  - bg-primary: **#FCFCFC**
  - bg-secondary and chat-background: **#F3F4F5**
- Fills:
  - fill-primary: #FFFFFF
  - fill-secondary: #F3F4F5
- Chat bubbles:
  - user bubble: **#CBE5FF**, text #111112
  - agent bubble: **#FFFFFF** (token value)
  - In the App Store art the agent bubble samples **#EAEAEC** on a **#FDFDFD** chat background. Pick one look and stay consistent.
- Text:
  - text-primary: #111112
  - text-secondary: #000409 at about 59% opacity
  - text-tertiary: #000711 at about 37% opacity
- Accent: #0064D4.

**Dark theme (`.dark`)**
- Backgrounds:
  - bg-primary / bg-secondary: **#181819**
  - wash: #1F1F20
- Fills:
  - fill-primary: **#28292B**
- Chat bubbles:
  - agent bubble: **#252628**
  - user bubble: **#0074E8**, white text
- Text:
  - text-primary: #FFFFFF
  - text-secondary: #F2F7FF at about 53% opacity
  - text-tertiary: #F1F6FF at about 38% opacity
- Divider: #FFFFFF at 12% opacity.
- Accent: **#1793FF**.
- A ".dark-elevated" variant (sheets) uses bg #28292B and fill #323435.
- The landing-page illustrations use a slightly lighter grey: phone background #1F1F1F, bubbles and cards #3E3E3E or #27292B / #3A3C3D, user bubble #0074E7.

**Accent colours the user can choose** (`data-accent-color`; light / dark):

| Accent | Light | Dark |
|---|---|---|
| Blue (default) | #0064D4 | #1793FF |
| Green | #008200 | #07B123 |
| Red | #C01F37 | #FA4758 |
| Indigo | #4553E4 | #6B84FF |
| Purple | #8523C6 | #BC6EF1 |
| Pink | #C62385 | #F16EBC |
| Orange | #C65323 | #F1916E |
| Monochrome | black | white |

**Other tokens**
- Call-UI accent: #4B93FF; gradient #7CC9FF → #0088FF.
- End-call red: #E7354A.
- Shopping "golden" gradient: #E2BC6E → #C79638 → #E2BC6E.

**Radii**
- Scale from `--radius-1` to `--radius-38`, multiplied by `--radius-density` (1).
- **Chat bubble radius: 22px.** When bubbles are grouped, the corners on the tail side drop to **6px**. A corner cap of 60% turns short one-line bubbles into pills.
- Bottom sheets: top radius 44px, bottom radius 58px.
- Avatars: 50% (circles).
- Sonner toasts: 8px.
- Estimated from screenshots:
  - cards (browser, file, approval): about 20–24px
  - composer, buttons (Deny/Allow, "Open browser"), status pill and tab bar: fully rounded pills

**Shadows**
- elevation-1: `0 2px 8px #11111214, 0 2px 16px #1111120A`
- elevation-2: `0 4px 12px #1111121F, 0 6px 24px #11111214`
- elevation-3: `0 6px 16px #11111229, 0 8px 32px #1111121F`

### 4c. Screens

**Main chat (iPhone, light, from the App Store)**
- **Top bar:**
  - Left: a circular button with a hamburger icon (opens side chats and settings).
  - Centre: the **avatar** (a circle, about 44pt, showing the user's chosen character). Under it is a small **name and status pill**, e.g. "Muse" over "Booking reservation…" in grey.
  - Right: a pill holding a phone (call) icon and a gift icon.
- **Messages:**
  - Messenger-style. User bubbles sit on the right in light blue. Agent bubbles sit on the left in light grey.
  - Emoji reactions appear as a small round badge on a bubble's corner.
  - The typing indicator is a grey pill with three dots.
- **Rich cards inside the chat:**
  - **Browser card:** a rounded grey card with a blue square icon showing a globe and the label "Browser / Selecting seats…". Below is a **live white preview** of the web page (e.g. a cinema seat map, with chosen seats in #0566D0-ish blue). At the bottom is a full-width pill button, **"Open browser"**.
  - **File/artifact card:** a document thumbnail on top. Below, a red "PDF" (or blue "DOCX") file glyph, the title "School trip parental conse…" with ellipsis, the type "PDF", and a "⋯" menu.
  - **Approval (checkout) card:**
    - Header: a cart icon and "Checkout · Muse wants to place an order at ncvss.com". Grey helper text: "Verify the details… before approving".
    - An embedded screenshot of the merchant page with a floating "Review order ↗" pill.
    - A payment row: VISA glyph, "Credit card •••• 1234", "Pay with Link" and a chevron.
    - "Estimated total $80".
    - Two equal pills: **Deny** (grey) and **Allow** (solid blue).
  - **Artifact tiles** (web): a large image or document preview over a white footer with an emoji icon, title, and "Artifact · Just now".
- **Composer:** a full-width pill with "+" on the left and "Message" placeholder. On the right are a mic icon and (dark web) a voice-waveform icon. While typing, a **blue circular send button with an up arrow** appears.
- **Bottom tab bar:** a floating rounded pill with 5 outline icons. The selected one sits on a light chip (#ECEEF0).
  - Icons: speech bubble (Chat), document/book (Library or Feed), lightbulb (Ideas), checkbox (Goals), grid of shapes (Spaces/apps).
  - Tabs can be reordered (SmartScope). Since Nov 2026, Spaces can be pinned to the tabs or the sidebar.

**Status / activity view** (tap the avatar)
- A large avatar with a pencil edit badge, the name ("Veda"), and the status line "⏳ Checking price".
- A segmented control with 4 icons: a list (activity), a shield (permissions), a clock/half-circle, and a fingerprint (Soul and Memory cards, i.e. SOUL.md and MEMORY.md).
- A "Today" list. Each row has a round grey icon (globe or browser), a bold title ("Find rain jacket options"), a grey subtitle ("Checking rain jacket inventory in size small") and a timestamp ("21:19").
- **The active row is highlighted on grey and has a black circular stop button** (a square inside).
- Source: blog image "Muse status and activity view".

**Goals tab**
- Large title "Goals".
- Section "● Tracking" with a green dot and green label. Rows have a checkbox, a bold title ("Kiran – Flag Football 2026"), a grey subtitle ("First training session is 17 Sep – 10 days away") and a kebab ⋮ menu. A "Show 8 more" link follows.
- Section "● Goals" with a blue dot and blue label, in the same row style.
- SmartScope reports seven create-goal categories: Health, Relationships, Finance, Career, Interests, Productivity, Other.

**Ideas tab**
- Large bold "Ideas" title.
- Each row has a **3D emoji-style illustration** (cake, food boxes, aeroplane, calendar, stroller, shoe), a bold first-person title ("I can line up Kiran's steak dinner…") and 2–4 lines of grey body text.

**Connectors** (settings)
- iOS-style grouped lists on #F3F5F7 with a search field and an "Available / Connected" segmented control.
- A "Featured" section (Instagram, Meta Business Manager, OpenTable, with colour app icons).
- A "Productivity" section (Gmail, Google Calendar, Google Contacts, Plaid) with blue "Connect" text links.

**Muse inside WhatsApp:** the same agent in a normal WhatsApp chat (beige wallpaper #F5F2EC, green outgoing bubbles #E1F8DA), shown side by side with the Muse app in landing art.

**Web (muse.ai):**
- Dark by default if your system is dark (#181819).
- Login hero: the blue "m" logo, "Muse 🧸, AI that gets it done for you" with the avatar inline in the headline, a pill text field and a pill "Continue" button in #4B93FF-ish blue.

### 4d. How Muse shows a task in progress
1. **The avatar header is the status indicator.**
   - The avatar animates: the default plush character wears headphones and types on a laptop while working, and waves while connecting.
   - The pill under it shows an emoji plus a present-tense status: "🍿 Booking tickets…", "Creating shopping list", "is checking schedule", "Booking reservation…".
   - The designer called this "three-layer status": header pill → activity list → full activity log and browser.
2. **Activity log** (tap the avatar): a timestamped list of steps. The running step is highlighted and has a **stop** button.
3. **Browser cards** in chat: a live thumbnail of the cloud VM's browser, a "Selecting seats…" subtitle, and an "Open browser" button so you can watch or take over. Each user has a "Muse Secure VM", a cloud Linux computer with a full browser.
4. **Approval cards:** fixed, structured cards with accept/reject. They appear only for hard-to-undo actions (sending email, buying), to avoid "banner blindness".
5. **Results arrive as artifacts:** files, PDFs, dashboards and itineraries as cards in chat. They are kept in the Library (sections "Artifacts" and "Media").
6. **Proactive messages:** Muse posts unprompted updates, e.g. "Tickets have just come on sale for the film you're tracking…" or "⚠️ Your flight is delayed 2hrs…".

**Not used:** there is no "sources" chip row or step-by-step reasoning list in Muse's main chat UI in any official image. Those belong to the Meta AI app (next section).

### 4e. Meta AI app (separate from Muse), redesigned April 2026
- White background with very light grey-blue user prompt bubbles (#F1F5F8), aligned right.
- Top bar: hamburger on the left; new-chat and "⋯" on the right.
- **Agent progress:** a small **purple Meta AI symbol** followed by "Running 3 subagents". Below it is an indented thread list (a thin vertical line linking the items). Each subagent has a title (e.g. "Search Florida Culture & Cuisine Researcher") and a grey status line.
- Composer: "Ask Meta AI…" with "+" on the left, a **"Thinking"** mode label (Instant/Thinking switch) and a mic.
- Text: #3C3D3D; blue accent around #005BE7.

### 4f. Dark vs light
- **Light** is used in the App Store art and the sizzle film.
- **Dark** is used on muse.ai and in the landing illustrations.
- Both are fully specified in the tokens above. Settings has an "Appearance" item and user-selectable accent colours.

### 4g. Signature motion
- **No ring animation for Muse.** The ring was Meta AI's old identity. The Meta AI *new* logo animation is a petal bloom shifting from violet to magenta (the GIF above).
- **The Muse signature is the avatar:**
  - The default **"Jollybot"** mascot (named by Axios; designed by Alex Cornell) is a fuzzy cream felt/plush hooded creature. It has dot eyes, pink cheeks and a tiny smile, on white, shown in a circle.
  - Loops are about 4 s at 320×320:
    - `hatch_connecting.mp4`: the creature waves.
    - `hatch_working.mp4`: it wears silver headphones and types on a silver laptop.
  - Users can create their own avatar ("Veda" is a felt doll with curly hair and a striped scarf).
  - Since Nov 2026, real-time video calls with the avatar exist ("Muse Realtime Avatar", 448×768 at 25 fps): https://research.meta.ai/blog/bringing-your-muse-to-life
- **Typing indicator:** three bouncing dots in a grey pill.
- **Official film language** (sizzle, 82.6 s):
  - **Backgrounds:** white to pale-blue gradients, sampled #FFFFFF / #FCFEFF at the top to **#B5DAFB / #C4DAF7** at the bottom-right. A neutral version runs #F2F2F4 → #C9D9EF.
  - **Type:** large black Optimistic lines centred on screen ("Muse is", "A new kind of AI", "○ Done!" with a blue ring checkbox glyph).
  - **Close-ups:** extreme close-ups of UI sliding past (inbox rows with coloured initial avatars, a gradient-blue "Submit" pill button, a yellow-header "Easy 2-Mile Recovery Run" card).
  - **Header shots:** the avatar plus status-pill header floating over white.
  - **Grids:** a grid of **3D object icons** (calendar, aeroplane, piggy bank, envelope, cart, popcorn) around the app icon. 3D popcorn also bursts out of the browser card in the landing art.
  - **End card:** "AI that keeps you in the loop" above the white app icon with the blue "m".

---

## 5. Brand colours (summary)

| What | Hex | Status |
|---|---|---|
| Meta logo symbol gradient | #0081FB → #0064E0 | Sampled from the official brand page (#0081F9 / #0064E0) |
| Meta wordmark ink | #1C2B33 | Sampled #1C2A33 |
| **Muse logo gradient** | **#0082FB → #0064E0 → #0040DC** | **Exact, from the official SVG** |
| Muse accent (light / dark) | #0064D4 / #1793FF | Exact tokens |
| Muse user bubble (light / dark) | #CBE5FF / #0074E8 | Exact tokens |
| Muse agent bubble (dark) | #252628 | Exact token |
| Muse dark background | #181819 | Exact token |
| Muse film background gradient | #FFFFFF → #B5DAFB | Sampled from the sizzle film |
| **New Meta AI symbol (Apr 2026)** | **#5B4BFB → #6554FD → #8D57FD → #BA4BFC → #DC5CFD → #F055FE** | Sampled from the official GIF; GIF colours are approximate |
| Old Meta AI ring (retired) | #71F6D2 / #0DACF1 / #F5A3E0 | **Unverified** third-party values; Meta never published any |

---

## 6. Gaps and caveats
- Axios (mascot story) and Fast Company (design story) returned 403, so their details come from search snippets only.
- I did not open any "Download all images" ZIP, logo ZIP, Figma file or Figma app.
- The App Store and blog images may show slightly older builds than the current app. The tokens are live as of 17 Dec 2026.
- Meta has no published Muse brand guidelines. The safest faithful rebuild uses the tokens in section 4b, and the official screens in 4a as references.
