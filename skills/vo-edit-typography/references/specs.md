# Reference Specs

Working numbers for VO edit typography. Platform UI shifts, so verify encroachment against a current screenshot on a real device before locking a template.

## Platform UI encroachment (vertical 1080x1920)

Approximate areas covered by native interface. Treat as no-go zones for any type that must be read.

| Platform | Bottom | Right | Top | Notes |
| --- | --- | --- | --- | --- |
| TikTok | 300 to 400px (caption, handle, CTA, music ticker) | 110 to 140px (action rail) | 120px (tabs) | Deepest bottom encroachment of the three. Rail extends high. |
| Instagram Reels | 250 to 340px (caption, audio, CTA) | 90 to 130px (action rail) | 150px (header) | Caption expansion on tap covers more. |
| YouTube Shorts | 180 to 280px (title, channel, CTA) | 80 to 120px (action rail) | 100px | Shallowest, but title line wraps unpredictably. |

**Safe working frame for a single asset posted to all three:** inside 110px left, 150px right, 170px top, 400px bottom. That leaves roughly 820 x 1350 of usable area.

## Hold durations

Minimum frames on screen for a comfortable read. Add frames for unfamiliar words, proper nouns, and long numbers.

| Set length | 24fps | 30fps | 60fps |
| --- | --- | --- | --- |
| 1 word | 10 | 12 | 24 |
| 2 to 3 words | 16 to 24 | 20 to 30 | 40 to 60 |
| 4 words | 28 to 36 | 35 to 45 | 70 to 90 |
| Caption line (6 to 9 words) | 36 to 48 | 45 to 60 | 90 to 120 |

Minimum clean gap between consecutive emphasis sets: 4 frames at 24 and 30fps, 8 at 60fps.

## Reading speed

- Comfortable burned-caption ceiling: about 4 words per second, or roughly 14 to 16 characters per second.
- Emphasis type should sit well under this. If a set is hitting the ceiling, it belongs in the caption layer.
- All-caps text reads roughly 10 to 15 percent slower than sentence case at the same size. Factor it into holds.

## Type scale (1080 width reference)

Point sizes assume a 1080x1920 comp. Scale proportionally for other frame sizes.

| Role | Size range | Weight | Case |
| --- | --- | --- | --- |
| Primary emphasis | 90 to 160pt | Heavy or Black | Caps |
| Secondary emphasis | 45 to 80pt | Medium or Semibold | Caps or sentence |
| Hero number | 140 to 260pt | Heavy or Black | Numerals |
| Number label | 36 to 56pt | Medium | Caps |
| Structure, section title | 40 to 60pt | Medium | Caps |
| Burned caption | 44 to 64pt | Regular or Medium | Sentence |

## Tracking

Values in thousandths of an em.

| Context | Tracking |
| --- | --- |
| Caps, display size (90pt+) | +20 to +60 |
| Caps, mid size (40 to 90pt) | +15 to +40 |
| Lowercase, display size | -10 to -25 |
| Lowercase, mid size | -5 to 0 |
| Caption size | 0 to +10 |
| Numerals, display | -20 to 0 |

Larger size takes tighter tracking. Smaller size takes looser. Caps always need more than lowercase at the same size.

## Leading

Expressed as a multiplier of point size.

| Context | Leading |
| --- | --- |
| Display type, 2 lines | 0.90 to 1.00 |
| Display type, 3+ lines | 0.95 to 1.05 |
| Caption, 2 lines | 1.20 to 1.35 |
| Structure, single line | n/a |

## Legibility treatments

| Treatment | Settings | Use when |
| --- | --- | --- |
| Dead space placement | Reframe or reposition | Always first choice |
| Scrim | Black, 35 to 55 percent, feather 150 to 400px beyond bounds | Busy or high-contrast footage |
| Shadow | 20 to 35 percent opacity, 20 to 60px blur, 0 to 6px offset | Mid-detail footage, subtle separation |
| Stroke | 1 to 3px at 1080 width, maximum | Thin type only, as a last resort |
| Box or lozenge | Solid or 80 percent plus, tight padding | Labels and structure type, never emphasis |

Avoid: strokes above 3px, glow, bevel, outer shadow with large offset, blur-in longer than 6 frames.

## Motion

| Property | Duration | Easing |
| --- | --- | --- |
| Entrance, cut-on | 0 frames | n/a |
| Entrance, position or scale | 4 to 8 frames | Fast out, ease in to rest |
| Entrance, opacity only | 3 to 6 frames | Linear is fine |
| Exit | 2 to 4 frames, or hard cut | Linear |
| Count-up | Matches the VO phrase describing the change | Ease out at the end |

The entrance must fully settle before the stressed syllable ends. Animate one property per set.

## Figure handling

- Prefer lining figures over oldstyle for display.
- Prefer tabular figures for count-ups, columns, and any number that changes on screen.
- Percent sign, currency symbol and units: 50 to 70 percent of figure size, optically aligned.
- Thousands separators: include them. 1,400,000 reads instantly. 1400000 does not.
- Decimals: round to the precision the VO speaks. If the voice says "about four and a half million", set 4.5M, not 4,512,338.

## Density ceilings

| Metric | Ceiling |
| --- | --- |
| Emphasis sets per 10 seconds of VO | 5 |
| Proportion of VO words set as emphasis | 15 percent |
| Words per emphasis set | 4 |
| Families per edit | 2 |
| Weights per edit | 3 |
| Accent colour uses per 10 seconds | 1 |
| Anchor positions per edit | 1 |

Halve the first two if using per-word sequential animation.
