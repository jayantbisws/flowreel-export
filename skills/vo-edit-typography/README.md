# VO Edit Typography

A Claude skill for setting on-screen typography in voiceover-led video edits.

It treats type as an editorial decision before a design one. The core premise: a VO edit runs three channels at once (what the ear hears, what the eye sees, what the viewer reads), and type is only worth placing when it carries something the other two cannot.

## What it covers

- The three type layers (captions, emphasis, structure) and the separate rules each one follows
- Word selection: which VO words are load-bearing and which are decoration
- Frame-accurate timing against stressed syllables, with hold and gap minimums per frame rate
- Hierarchy, scale, case, tracking and leading defaults
- Placement, platform UI safe zones, and legibility treatment in order of preference
- Motion rules, and when the correct motion is none
- Number and figure handling
- Twelve named failure modes
- A four-step QC pass

## Files

| File | Contents |
| --- | --- |
| `SKILL.md` | The spec and workflow |
| `references/specs.md` | Working numbers: safe zones, hold durations, type scale, tracking, leading, treatments, density ceilings |

## Install

Download the folder and add it to your skills directory.

```
git clone https://github.com/thestorytimekid/vo-edit-typography.git
```

Then place the folder in your Claude skills location, or zip it as `vo-edit-typography.skill` with `SKILL.md` at the top level and upload it.

## Use

Invoke it when building emphasis type, burned captions or titles on a VO-driven edit, when auditing an editor's text work, when a cut feels noisy or redundant, or when locking a reusable type system for a channel or client.

## Notes

Platform UI dimensions shift. Verify encroachment against a current screenshot on a real device before locking a template.

Every number in `references/specs.md` is a starting point. Optical judgement overrides it.
