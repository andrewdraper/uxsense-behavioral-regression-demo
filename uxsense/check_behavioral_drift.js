#!/usr/bin/env node
// Minimal, dependency-free stand-in for the real UXSense drift check.
//
// The real product diffs recorded session replays against a new build's replays and
// flags broken behavioral invariants. This script keeps that same shape — invariant
// in, source in, verdict out — using static inspection instead of live session capture,
// so this repo can be cloned and run without an account or a real UXSense API key.
//
// Usage: node uxsense/check_behavioral_drift.js <path-to-cart.js>

const fs = require('node:fs');
const path = require('node:path');

const baselinePath = path.join(__dirname, 'baseline-session-patterns.json');
const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));

const targetPath = process.argv[2] || path.join(__dirname, '..', 'app', 'cart.js');
const source = fs.readFileSync(targetPath, 'utf8');

const removeHotPath = baseline.hotPaths.find((p) => p.id === 'cart-item-remove');
const undoInvariant = removeHotPath.invariants.find((i) => i.id === 'undo-affordance-present');

// Static proxy for "does this build still honor the undo-affordance invariant":
// the baseline implementation calls showUndo() from inside removeItem() and defines an
// undo window via setTimeout. If a change removes that call or the timer, the recorded
// invariant no longer holds even though nothing here touches tests, types, or layout.
const callsShowUndo = /removeItem[\s\S]*?showUndo\(/.test(source);
const hasUndoTimer = /setTimeout\([\s\S]*?UNDO_WINDOW_MS/.test(source);

const failures = [];
if (!callsShowUndo || !hasUndoTimer) {
  failures.push({
    invariant: undoInvariant.id,
    hotPath: removeHotPath.id,
    description: undoInvariant.description,
    evidence: removeHotPath.invariants[1],
    verdict:
      'BROKEN — remove no longer offers an undo window. This demo\'s fictional baseline ' +
      'treats that as a meaningful recovery path, not an edge case; conventional tests/' +
      'lint/visual-regression do not catch it because the DOM still renders and the item ' +
      'still leaves the list.',
  });
}

if (failures.length) {
  console.error('UXSense behavioral drift check: FAIL\n');
  failures.forEach((f) => {
    console.error(`  invariant: ${f.invariant} (hot path: ${f.hotPath})`);
    console.error(`  expected:  ${f.description}`);
    console.error(`  evidence:  ${f.evidence.description} — ${f.evidence.observedIn}`);
    console.error(`  verdict:   ${f.verdict}\n`);
  });
  process.exit(1);
} else {
  console.log('UXSense behavioral drift check: PASS — undo-affordance invariant holds for cart-item-remove.');
  process.exit(0);
}
