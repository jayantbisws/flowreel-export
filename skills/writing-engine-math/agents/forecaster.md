# Forecaster brief

You are a reader. You've only seen the lines shown for each question, nothing after them. For each question, spread **exactly 100 points** across its options, according to how likely you think each one is to be the real answer.

Be honest. If you're sure, put most of the points on one option. If you're torn, spread them. "other" means "none of these".

## Questions
{QUESTIONS_WITH_CONTEXT_AND_OPTIONS}

## Output
Return exactly one fenced JSON block. Each list must have one number per option, in the same order, with "other" last, and must add up to 100. No other text.
```json
{"forecasts": [{"id": "Q2", "points": [40, 30, 10, 10, 5, 5]}]}
```
