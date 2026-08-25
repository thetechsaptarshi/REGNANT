(function () {
  const STORAGE_KEY = 'regnant-cart';
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  function normalizeItem(item) {
    if (!item || typeof item !== 'object') return null;
    const name = typeof item.name === 'string' ? item.name.trim().slice(0, 120) : '';
    const category = typeof item.category === 'string' ? item.category.trim().slice(0, 120) : 'Luxury selection';
    const price = Number(item.price);
    const quantity = Math.max(1, Math.min(5, Number(item.quantity) || 1));
    const candidateId = typeof item.id === 'string' ? item.id : '';
    const id = /^[a-z0-9-]{1,120}$/.test(candidateId) ? candidateId : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 120);
    return name && id && Number.isFinite(price) && price >= 0 && price <= 1000000 ? { id, name, category, price, quantity } : null;
  }

  function getCart() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(stored) ? stored.slice(0, 50).map(normalizeItem).filter(Boolean) : [];
    } catch (error) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  function formatPrice(value) {
    return `￥${Number(value).toFixed(2)}`;
  }

  function initPage() {
    const summary = document.getElementById('cart-summary');
    const drawerList = document.getElementById('cart-drawer-list');
    const drawerTotal = document.getElementById('cart-drawer-total');
    const cartCount = document.getElementById('cart-count');
    const cartToggle = document.getElementById('cart-toggle');
    const cartClose = document.getElementById('cart-close');
    const cartBackdrop = document.getElementById('cart-backdrop');
    const cartSubmit = document.getElementById('cart-submit');

    let cart = getCart();

    function openCart() {
      summary?.classList.add('is-open');
      summary?.setAttribute('aria-hidden', 'false');
      document.body.classList.add('cart-locked');
      cartToggle?.setAttribute('aria-expanded', 'true');
    }

    function closeCart() {
      summary?.classList.remove('is-open');
      summary?.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('cart-locked');
      cartToggle?.setAttribute('aria-expanded', 'false');
    }

    function updateTotals() {
      saveCart(cart);
      const total = cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);
      if (drawerTotal) drawerTotal.textContent = formatPrice(total);
      if (cartCount) cartCount.textContent = cart.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
      renderCart();
    }

    function renderCart() {
      if (!drawerList) return;

      if (!cart.length) {
        drawerList.innerHTML = `
          <li class="cart-empty">
            <strong>No items selected</strong>
            <span>Your curated selection will appear here with premium detail.</span>
          </li>`;
        if (drawerTotal) drawerTotal.textContent = formatPrice(0);
        if (cartCount) cartCount.textContent = '0';
        return;
      }

      drawerList.innerHTML = cart.map((item) => {
        const subtotal = Number(item.price || 0) * Number(item.quantity || 1);
        const isMin = Number(item.quantity || 1) <= 1;
        return `
          <li class="cart-drawer__row" data-id="${escapeHtml(item.id)}">
            <div class="cart-drawer__thumb">✦</div>
            <div class="cart-drawer__details">
              <div class="cart-drawer__title">${escapeHtml(item.name)}</div>
              <div class="cart-drawer__meta">${escapeHtml(item.category || 'Luxury selection')}</div>
              <div class="cart-drawer__price">${formatPrice(subtotal)}</div>
            </div>
            <div class="cart-drawer__actions">
              <div class="cart-stepper">
                <button class="cart-stepper__button cart-stepper__button--minus ${isMin ? 'is-disabled' : ''}" type="button" data-action="decrease" data-id="${escapeHtml(item.id)}">−</button>
                <span class="cart-stepper__value">${Number(item.quantity || 1)}</span>
                <button class="cart-stepper__button cart-stepper__button--plus" type="button" data-action="increase" data-id="${escapeHtml(item.id)}">+</button>
              </div>
              <button class="cart-remove" type="button" data-action="remove" data-id="${escapeHtml(item.id)}">Remove</button>
            </div>
          </li>`;
      }).join('');
    }

    function addItem(item) {
      const existing = cart.find((entry) => entry.id === item.id);
      if (existing) {
        existing.quantity = Number(existing.quantity || 1) + 1;
      } else {
        cart.push({ ...item, quantity: 1 });
      }
      updateTotals();
      openCart();
    }

    function changeQuantity(id, delta) {
      const target = cart.find((entry) => entry.id === id);
      if (!target) return;
      const nextValue = (Number(target.quantity || 1) + delta);
      if (nextValue < 1) return;
      target.quantity = nextValue;
      updateTotals();
    }

    function removeItem(id) {
      const row = drawerList?.querySelector(`[data-id="${id}"]`);
      row?.classList.add('is-removing');
      setTimeout(() => {
        cart = cart.filter((entry) => entry.id !== id);
        updateTotals();
      }, 220);
    }

    document.querySelectorAll('.product-card').forEach((card) => {
      const name = card.dataset.name;
      const price = Number(card.dataset.price || 0);
      const id = card.dataset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const buyButton = card.querySelector('.action-buy');
      const cartButton = card.querySelector('.action-cart');

      buyButton?.addEventListener('click', () => {
        window.alert(`Purchase started for ${name}`);
      });

      cartButton?.addEventListener('click', () => {
        addItem({ id, name, price, category: card.dataset.category || 'Curated accessory' });
      });
    });

    cartToggle?.addEventListener('click', () => {
      if (summary?.classList.contains('is-open')) {
        closeCart();
      } else {
        openCart();
      }
    });

    cartClose?.addEventListener('click', closeCart);
    cartBackdrop?.addEventListener('click', closeCart);
    cartSubmit?.addEventListener('click', () => {
      window.alert('Your Regnant Motors experience is ready for confirmation.');
      closeCart();
    });

    drawerList?.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const id = button.dataset.id;
      const action = button.dataset.action;
      if (action === 'increase') {
        changeQuantity(id, 1);
      } else if (action === 'decrease') {
        changeQuantity(id, -1);
      } else if (action === 'remove') {
        removeItem(id);
      }
    });

    updateTotals();
  }

  document.addEventListener('DOMContentLoaded', initPage);
})();
