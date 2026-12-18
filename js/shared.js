(() => {
  const KEY = 'citra-cart-items';
  let memoryCart = [];
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || '[]');
      memoryCart = Array.isArray(value) ? value.filter((item) => item && item.id && Number(item.qty) > 0) : [];
      return memoryCart;
    } catch { return memoryCart; }
  };
  const write = (items) => {
    memoryCart = items;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* Keep the cart usable for the current page. */ }
    render();
    window.dispatchEvent(new CustomEvent('citra:bag-updated', { detail: { items, count: api.count() } }));
  };
  const api = {
    items: read,
    count: () => read().reduce((total, item) => total + Number(item.qty), 0),
    addItem(product, quantity = 1, finish = '') {
      const items = read();
      const id = String(product.id);
      const existing = items.find((item) => item.id === id && item.finish === finish);
      if (existing) existing.qty += quantity;
      else items.push({ id, name: product.name, price: Number(product.price), qty: quantity, finish });
      write(items);
    },
    addToBag(quantity = 1, name = 'Citra item') {
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      api.addItem({ id, name, price: 48 }, quantity);
    },
    setQuantity(id, finish, quantity) {
      const items = read();
      const item = items.find((entry) => entry.id === id && entry.finish === finish);
      if (!item) return;
      if (quantity <= 0) api.remove(id, finish);
      else { item.qty = quantity; write(items); }
    },
    remove(id, finish) { write(read().filter((item) => !(item.id === id && item.finish === finish))); },
    clear() { write([]); }
  };
  window.CitraStore = api;

  const drawer = () => document.querySelector('.cart-drawer');
  const countNodes = () => document.querySelectorAll('.bag-count').forEach((node) => { node.textContent = String(api.count()); });
  const render = () => {
    countNodes();
    const content = document.querySelector('.cart-items');
    if (!content) return;
    const items = read();
    content.replaceChildren();
    if (!items.length) {
      const empty = document.createElement('p'); empty.className = 'cart-empty'; empty.textContent = 'Your bag is waiting for something lovely.'; content.append(empty);
    } else items.forEach((item) => {
      const row = document.createElement('article'); row.className = 'cart-line';
      const details = document.createElement('div'); details.className = 'cart-line-details';
      const title = document.createElement('strong'); title.textContent = item.name;
      const finish = document.createElement('small'); finish.textContent = item.finish ? `Finish: ${item.finish}` : '';
      const price = document.createElement('span'); price.textContent = `$${(item.price * item.qty).toFixed(2)}`;
      details.append(title, finish, price);
      const controls = document.createElement('div'); controls.className = 'cart-quantity';
      const minus = document.createElement('button'); minus.type = 'button'; minus.textContent = '−'; minus.setAttribute('aria-label', `Remove one ${item.name}`);
      const qty = document.createElement('span'); qty.textContent = String(item.qty);
      const plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', `Add one ${item.name}`);
      minus.addEventListener('click', () => api.setQuantity(item.id, item.finish, item.qty - 1));
      plus.addEventListener('click', () => api.setQuantity(item.id, item.finish, item.qty + 1));
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'cart-remove'; remove.textContent = 'Remove'; remove.addEventListener('click', () => api.remove(item.id, item.finish));
      controls.append(minus, qty, plus, remove); row.append(details, controls); content.append(row);
    });
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const subtotalNode = document.querySelector('.cart-subtotal');
    if (subtotalNode) subtotalNode.textContent = `$${subtotal.toFixed(2)}`;
    const shipping = document.querySelector('.cart-shipping');
    if (shipping) shipping.textContent = subtotal >= 80 ? 'Your order ships free!' : `You’re $${(80 - subtotal).toFixed(2)} away from free shipping.`;
    const checkout = document.querySelector('.cart-checkout');
    if (checkout) checkout.disabled = !items.length;
  };
  const open = () => {
    const el = drawer(); if (!el) return;
    render(); el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
    document.querySelector('.cart-backdrop')?.classList.add('is-open');
    document.body.classList.add('drawer-open');
    document.querySelector('.cart-close')?.focus();
  };
  const close = () => {
    const el = drawer(); if (!el) return;
    el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true');
    document.querySelector('.cart-backdrop')?.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
  };
  window.CitraCartDrawer = { open, close, render };

  document.addEventListener('DOMContentLoaded', () => {
    render();
    document.querySelectorAll('.cart').forEach((button) => button.addEventListener('click', (event) => { event.preventDefault(); open(); }));
    document.querySelectorAll('.cart-close').forEach((button) => button.addEventListener('click', close));
    document.querySelectorAll('.cart-backdrop').forEach((backdrop) => backdrop.addEventListener('click', close));
    document.querySelectorAll('.continue-shopping').forEach((button) => button.addEventListener('click', close));
    document.querySelectorAll('.cart-checkout').forEach((button) => button.addEventListener('click', () => {
      if (!api.count()) return;
      const order = `CIT-${String(Date.now()).slice(-6)}`;
      api.clear();
      render();
      const message = document.querySelector('.cart-empty');
      if (message) message.textContent = `Thank you! Your order number is ${order}.`;
    }));
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && drawer()?.classList.contains('is-open')) close(); });
    window.addEventListener('citra:bag-updated', render);
    window.addEventListener('storage', render);
    const topButton = document.querySelector('.back-to-top');
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (topButton) topButton.classList.toggle('is-visible', y > 360);
    }, { passive: true });
    topButton?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  });
})();
