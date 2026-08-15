// Baseline cart behavior for the UXSense demo.
//
// Established pattern (see uxsense/baseline-session-patterns.json — a fictional
// dataset invented for this demo, not real customer data): clicking "Remove" does
// NOT delete instantly. It hides the item and opens a 5s undo window. Only after
// the window elapses without an undo does the item actually leave the cart. In this
// demo's story, users routinely misclick and rely on that undo path to recover.

const UNDO_WINDOW_MS = 5000;

function createCart(items) {
  let cart = items.slice();
  let pendingRemoval = null; // { item, timer }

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
    showUndo(item);
  }

  function showUndo(item) {
    const toast = document.getElementById('undo-toast');
    const message = document.getElementById('undo-message');
    message.textContent = `Removed ${item.name}`;
    toast.hidden = false;

    if (pendingRemoval) clearTimeout(pendingRemoval.timer);
    const timer = setTimeout(() => {
      toast.hidden = true;
      pendingRemoval = null;
    }, UNDO_WINDOW_MS);
    pendingRemoval = { item, timer };

    const undoButton = document.getElementById('undo-button');
    undoButton.onclick = () => {
      cart.push(item);
      clearTimeout(timer);
      toast.hidden = true;
      pendingRemoval = null;
      render();
    };
  }

  render();
  return { removeItem, getCart: () => cart };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createCart, UNDO_WINDOW_MS };
}
