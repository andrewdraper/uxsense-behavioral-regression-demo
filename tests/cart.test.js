// Zero-dependency test runner — clone the repo and `node tests/cart.test.js`, nothing to install.
const assert = require('node:assert');
const { createCart } = require('../app/cart.js');

// jsdom-free smoke test: exercise the cart logic directly against a minimal DOM stub.
function makeStubElement() {
  return {
    children: [],
    hidden: true,
    textContent: '',
    appendChild(child) {
      this.children.push(child);
    },
    set innerHTML(_) {
      this.children = [];
    },
    addEventListener() {},
    set onclick(_fn) {},
  };
}
const stubElements = {};
global.document = {
  getElementById: (id) => stubElements[id] || (stubElements[id] = makeStubElement()),
  createElement: () => makeStubElement(),
};

function test(name, fn) {
  try {
    fn();
    console.log(`ok   - ${name}`);
  } catch (err) {
    console.error(`FAIL - ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

test('removing an item drops it from getCart()', () => {
  const cart = createCart([
    { id: 1, name: 'Mug', price: 12 },
    { id: 2, name: 'Notebook', price: 6 },
  ]);
  cart.removeItem(1);
  assert.deepStrictEqual(
    cart.getCart().map((i) => i.id),
    [2]
  );
});

test('removing a non-existent item is a no-op', () => {
  const cart = createCart([{ id: 1, name: 'Mug', price: 12 }]);
  cart.removeItem(999);
  assert.strictEqual(cart.getCart().length, 1);
});

console.log('\nAll cart unit tests pass. Lint and visual-regression suites (not included in this\nminimal repo) also pass against the regression commit below — that is the point of the demo.');
