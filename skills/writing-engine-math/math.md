# The maths behind writing-engine-math

The research behind every choice here is in the project's `research/SYNTHESIS.md`. This file is the working summary.

## What each number means

| Symbol | Plain meaning | How it's measured |
|---|---|---|
| p | How sure readers are of their best guess | The biggest share of points, averaged over 3 forecasters |
| H | How uncertain they are overall (0-1) | The spread of points (entropy), divided by its maximum |
| Surp | How unexpected the answer was | 1 − the points readers put on the answer that actually came |
| Spec | Whether the question is concrete | At least 2 real options, and "other" under 30% |
| w | How much the question matters (0-3) | Set by the planner, fixed for the run |
| Planted | Whether the earlier lines set the answer up (0-3) | 2 checkers; both must give at least 2 |

## Per-line scores (all 0-1)

- **S, suspense:** the stakes-weighted average of 4p(1−p) over the short questions being held. It peaks when readers are torn about 50/50. Curiosity is strongest there (Kang 2009), and suspense is the expected swing of belief (Ely, Frankel & Kamenica 2015).
- **C, payoff:** Surp × w for each question the line closes, plus a 25% bonus for each extra question closed at once, capped at 1.
- **P, pull:** H × Spec × w of the new question the line opens.
- **G, long-loop schedule:** how closely the long loop's uncertainty follows a steady decline from its start value to zero at the end. It's re-forecast at about one-third and two-thirds of the way through.
- **T, tension:** the sum of w × H over everything held. This is the line on the chart.
- **L = 0.35·S + 0.30·C + 0.20·P + 0.15·G** if every gate passes, otherwise 0. The weights are starting values, tuned against the user's A/B picks.

## Gates (any failure means the line is rebuilt)
- The answer was planted.
- The line is understood as intended.
- At most 3 questions are open.
- No short question has been held for more than 4 lines without progress.
- The stack is never empty before the last line.

## Why L filters but doesn't decide
Measurements made by agents are noisy, and the forecasters are the same kind of model as the writer. So "surprising" partly means "unusual for Claude". L narrows each choice to 4 candidates. Pairwise judges, run in both orders, choose among those 4.

## What the chart should look like
- **Stakes:** rising.
- **Long-loop uncertainty:** falling steadily, then paid off at the end.
- **Tension:** a sawtooth. It drops a little at each payoff and rises at each new question, and never flatlines before the end.
