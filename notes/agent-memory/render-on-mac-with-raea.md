---
name: render-on-mac-with-raea
description: "User renders videos on their Mac with raea, not on this Linux VM; deliver a one-line curl command that downloads, renders and puts the video in the shared folder"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 3639fea8-2d44-432b-84be-c70a37ca41ab
  modified: 2026-12-13T16:11:25.883Z
---

Don't run full video renders on this machine. Build and check here, then hand over one command for the Mac that downloads the project from this VM, renders it with raea and moves the finished video to the shared folder (seen here as `/mnt/utm`).

**Why:** The user said (2026-12-13): "Don't render here, give me render script, then I will render on my [Mac] using raea, then move the output to shared folder", and then "give me one that downloads and renders like you did with that planet normal one". Repeated the same day ("again, don't render here") when a check here drew every frame at low size.

**How to apply:**
- Format: `curl -fsSL http://<VM address>:<port>/render-<name>.sh | bash`, served from a folder that holds only the package.
- `/mnt/utm` is read-only for user jb, so files can't be dropped there from here; the script on the Mac writes to it.
- Never loop over all frames of a film here, not even tiny ones for measuring. Single stills and small sheets only; measure the video that comes back from the Mac.
- raea has no build for this ARM Linux VM, so raea itself can't be tested here. Say so.
- The motion graphics skill project lives in `/home/jb/motion-work` (packer: `flowreel/raea/pack.mjs`).
- See also [[show-everything-on-screen]].

On 2026-12-15 the user went further: "reduce load on machine, offload the rendering to my mac". Heavy jobs such as cut-outs of filmed people, path-traced frames and storyboard stills all go to the Mac (a film's `prepare.sh` runs before the render there). Here: edit files, compile shaders, check timing in plain code, at most a single small still.
