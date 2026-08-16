# UXSense demo: the check that catches what tests don't

A minimal, real, runnable repo showing one specific failure mode: an AI coding agent
makes a change that passes every conventional check — unit tests, a lint-equivalent
syntax check, and (in a full app) visual regression — while quietly breaking a
behavioral pattern real users depend on.

No signing up, no API key, no build step. Clone it and run the checks yourself.

## The story, in two commits

1. **`Baseline: cart with recorded undo-affordance behavior`** (this branch, `main`) —
   a small cart page. Clicking "Remove" doesn't delete instantly: it hides the item
   and opens a 5-second undo window.
   [`uxsense/baseline-session-patterns.json`](uxsense/baseline-session-patterns.json)
   is a **made-up dataset invented for this repo** — it exists to give the undo
   window a concrete reason to matter (some share of removals get undone), not to
   represent a real UXSense customer or benchmark number.

2. **[`Simplify cart-item removal (agent-authored regression)` — PR #1](https://github.com/andrewdraper/uxsense-behavioral-regression-demo/pull/1)** —
   an agent asked to simplify the cart removes the undo toast and its timer, because
   nothing in the test suite or a visual-regression baseline referenced them. The DOM
   still renders correctly. The item still leaves the cart. Every conventional signal
   is green — except one.

## Run it yourself

```
git clone https://github.com/andrewdraper/uxsense-behavioral-regression-demo.git
cd uxsense-behavioral-regression-demo
node tests/cart.test.js                             # unit tests: PASS
node uxsense/check_behavioral_drift.js app/cart.js   # UXSense check: PASS (baseline holds)
```

That's `main` — the baseline, before the regression. Both checks pass here on
purpose: this is the "before" half of the demo.

To see the check catch the regression, check out the agent's branch:

```
git fetch origin pull/1/head:agent-change
git checkout agent-change
node tests/cart.test.js                             # unit tests: still PASS
node uxsense/check_behavioral_drift.js app/cart.js   # UXSense check: FAIL
```

```
UXSense behavioral drift check: FAIL

  invariant: undo-affordance-present (hot path: cart-item-remove)
  expected:  An undo control appears within 300ms of the remove click and stays
             actionable for >= 4000ms
  evidence:  Users click Undo within the window — a meaningful share of occurrences
             (illustrative demo figure, not a real measurement)
  verdict:   BROKEN — remove no longer offers an undo window. This demo's fictional
             baseline treats that as a meaningful recovery path, not an edge case;
             conventional tests/lint/visual-regression do not catch it because the
             DOM still renders and the item still leaves the list.
```

Or skip the checkout and just read
[PR #1](https://github.com/andrewdraper/uxsense-behavioral-regression-demo/pull/1) —
its CI run shows the same thing: `test` green, `drift` red, on the same commit.

The behavioral data in `uxsense/baseline-session-patterns.json` is invented for this
demo, not a UXSense product benchmark or customer statistic — see the note at the
top of that file.

## What each check actually looked at

| Check | What it verifies | Caught the regression? |
|---|---|---|
| Unit tests (`tests/cart.test.js`) | `removeItem` drops the right id from the cart array | No — the array logic is unchanged and correct |
| Syntax check (`.github/workflows/ci.yml`) | The file parses | No — not applicable |
| Visual regression (not included; described below) | Pixel/DOM diff of the rendered cart | Would likely pass — the list re-renders identically once the undo window elapses; nothing about the static layout changed |
| Behavioral drift check (`uxsense/check_behavioral_drift.js`) | Whether previously-recorded user interaction patterns still hold against this build | **Yes** — flags that the recorded `cart-item-remove` invariant no longer holds |

Visual regression is described rather than run here because it needs a headless
browser and a screenshot baseline, which would add real dependencies to a repo meant
to run with nothing installed. The behavioral point stands either way: pixel diffing
compares what's on screen, not what a user's next click assumes is still there.

## How the drift check works here vs. in UXSense itself

[`uxsense/check_behavioral_drift.js`](uxsense/check_behavioral_drift.js) is a
dependency-free stand-in, not the real product. It statically inspects `cart.js` for
the code paths that implement the recorded invariant (a call into the undo flow, a
timer keyed to the undo window). The real UXSense diffs actual session replays
against a new build's replays and flags broken interaction invariants directly,
without needing to read source at all. The shape is the same — invariant in, build
in, verdict out — so this stand-in demonstrates the category of check honestly
without requiring an account to try it.

Read more about the real product at
[uxsense.ai](https://uxsense.ai/?gtm_fleet=demand&experiment_id=EXP-008&utm_source=github&utm_medium=demo_repo&utm_campaign=exp-008).

## Files

- `app/` — the cart app (plain HTML/CSS/JS, no framework, no build step)
- `tests/cart.test.js` — zero-dependency unit tests (`node tests/cart.test.js`)
- `uxsense/baseline-session-patterns.json` — the recorded behavioral baseline
- `uxsense/check_behavioral_drift.js` — the drift check
- `.github/workflows/` — CI wiring showing both checks running on every push/PR
