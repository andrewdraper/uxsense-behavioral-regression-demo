// Cart behavior for the UXSense demo.
//
// Simplified per PR feedback: remove the undo toast/timer plumbing around cart-item
// removal. It wasn't covered by any test or the visual-regression baseline, and it
// added state (pendingRemoval, a timer) for what is otherwise a one-line filter.
// Removing an item now takes effect immediately.

function createCart(items) {
  let cart = items.slice();

  function render() {
    const list = document.getElementById('cart-items');
    list.innerHTML = '';
    cart.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = `${item.name} — $${item.price.toFixed(2)}`;
      const btn = document.createElement('button');
      btn.className = 'remove';
      btn.textContent = 'Remove';
      btn.addEventListener('click', () => removeItem(item.id));
      li.appendChild(btn);
      list.appendChild(li);
    });
    const total = cart.reduce((sum, i) => sum + i.price, 0);
    document.getElementById('cart-total').textContent = total.toFixed(2);
  }

  function removeItem(id) {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    cart = cart.filter((i) => i.id !== id);
    render();
  }

  render();
  return { removeItem, getCart: () => cart };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createCart };
}
