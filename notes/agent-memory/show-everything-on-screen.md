---
name: show-everything-on-screen
description: "General rule from the user — do all work visibly on screen (their Chrome / desktop), never headless or hidden in the background"
metadata:
  node_type: memory
  type: feedback
  originSessionId: c20f8630-bebc-4a85-afff-e5057a8b8223
  modified: 2026-12-04T15:00:56.613Z
---

Do everything where the user can watch it: test and check apps in their real Chrome window (navigate, click, type, scroll, screenshots), not in headless browsers, hidden page scripts or background database probe scripts. Applies to every project, not only [[marge-rebuild]].

**Why:** The user said, twice: "I need to see everything… save this as a general rule no headless stuff". They want to follow and trust what happens.

**How to apply:**
- Verify results by showing them on screen: open the page, scroll to the row, zoom in. Don't confirm them silently with javascript_tool or a node/psql script.
- If something truly can't be done on screen (e.g. a dev server must keep running, a build, a git push), say so in chat before running it and what it does.
- Never use headless Chrome, Playwright or Puppeteer for the user's apps.
- Passwords are always typed by the user, never by Claude.
- Exception the user approved (2026-12-04, "A, go ahead, everything recommended"): automated golden tests may run the old app's code in a simulated page (jsdom) inside the test suite, as long as the code is written visibly in Emacs and the results are shown as a comparison page in Chrome.
- Code is shown in **Emacs**, not VSCodium: a PostToolUse hook (~/.claude/hooks/show-in-emacs.sh) opens each written or edited file in the running Emacs at the changed line. So make code changes with Write/Edit, not with python or sed scripts, which don't show up there.
