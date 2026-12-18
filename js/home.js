(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  let sessionEmails = [];

  const hour = new Date().getHours();
  $('.time-greeting').textContent = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const menu = $('.menu-toggle');
  const nav = $('.nav');
  menu?.addEventListener('click', () => {
    const opening = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(opening));
    menu.setAttribute('aria-label', opening ? 'Close menu' : 'Open menu');
    nav?.classList.toggle('is-open', opening);
  });
  $$('.nav a').forEach((link) => link.addEventListener('click', () => {
    menu?.setAttribute('aria-expanded', 'false');
    nav?.classList.remove('is-open');
  }));

  // Rotate the hero finish colours and update the peach vase with each choice.
  const finishes = $$('.finish-dot');
  finishes.forEach((button) => button.addEventListener('click', () => {
    finishes.forEach((dot) => { dot.classList.toggle('selected', dot === button); dot.setAttribute('aria-pressed', String(dot === button)); });
    $('.finish-caption').textContent = `${button.dataset.finish} | 3 finishes`;
    $('#peach-vase')?.setAttribute('fill', button.dataset.color);
  }));

  // Count the figures once they scroll into view.
  const counters = $$('[data-count]');
  const countUp = (node) => {
    if (node.dataset.counted) return;
    node.dataset.counted = 'true';
    const target = Number(node.dataset.count);
    const start = performance.now();
    const duration = 1100;
    const draw = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const value = Math.round(target * eased);
      node.textContent = target >= 1000 ? `${value < 1000 ? value : Math.round(value / 1000)}k+` : String(value);
      if (progress < 1) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { countUp(entry.target); observer.unobserve(entry.target); }
    }), { threshold: .5 });
    counters.forEach((counter) => observer.observe(counter));
  } else counters.forEach(countUp);

  // Keep the reference testimonial visible until someone changes it manually.
  const testimonials = [
    ['“Beautifully wrapped, and the dried orange peel in the box smelled amazing. A gift that felt like a hug.”', 'Nimal P., Galle'],
    ['"The vase is even lovelier in person. It has already found its place by the window."', 'Maya & Colombo'],
    ['"A little package of calm. The details and care were wonderful."', 'Anu & Kandy'],
    ['"The finishing touches made our home feel calmer and brighter."', 'Nadee & Kandy']
  ];
  let quoteIndex = 0;
  const dots = $('.quote-dots');
  const renderQuote = (index) => {
    quoteIndex = (index + testimonials.length) % testimonials.length;
    $('.quote-text').textContent = testimonials[quoteIndex][0];
    $('.quote-credit').textContent = `— ${testimonials[quoteIndex][1]}`;
    $$('.quote-dot', dots).forEach((dot, i) => { dot.classList.toggle('selected', i === quoteIndex); dot.setAttribute('aria-pressed', String(i === quoteIndex)); });
  };
  testimonials.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button'; dot.className = 'quote-dot'; dot.setAttribute('aria-label', `Show testimonial ${index + 1}`);
    dot.addEventListener('click', () => renderQuote(index));
    dots.append(dot);
  });
  renderQuote(0);
  $('.quote-prev')?.addEventListener('click', () => renderQuote(quoteIndex - 1));
  $('.quote-next')?.addEventListener('click', () => renderQuote(quoteIndex + 1));

  // Three collection choices update the central copy and active indicator.
  const collectionData = [
    ['Small rituals', 'Tableware, candles and trinket dishes for slow mornings.'],
    ['Quiet botanicals', 'Hand-finished vessels and dried stems for softer corners.'],
    ['Glow & scent', 'Warm candlelight and gentle citrus notes for the evening.']
  ];
  $$('.collection-dots button').forEach((button) => button.addEventListener('click', () => {
    const index = Number(button.dataset.collection);
    $$('.collection-dots button').forEach((dot) => { dot.classList.toggle('selected', dot === button); dot.setAttribute('aria-pressed', String(dot === button)); });
    $('.collection-title').textContent = collectionData[index][0];
    $('.collection-description').textContent = collectionData[index][1];
  }));

  const orangeTypes = [
    { name: 'Valencia', size: 1, color: 'radial-gradient(circle at 34% 28%, #ffc16b, #f58224 63%, #d96217)' },
    { name: 'Blood orange', size: .9, color: 'radial-gradient(circle at 34% 28%, #f6a45a, #d95d36 64%, #a83d2d)' },
    { name: 'Clementine', size: .76, color: 'radial-gradient(circle at 34% 28%, #ffd070, #f69a2d 63%, #df7419)' }
  ];
  let orangeIndex = 0;
  const updateOrange = (step) => {
    orangeIndex = (orangeIndex + step + orangeTypes.length) % orangeTypes.length;
    const orange = orangeTypes[orangeIndex];
    $('.fresh-name').textContent = orange.name;
    $('.orange-variety').textContent = orange.name;
    $('.fresh-orange').style.setProperty('--orange-size', orange.size);
    $('.fresh-orange').style.background = orange.color;
  };
  $('.orange-prev')?.addEventListener('click', () => updateOrange(-1));
  $('.orange-next')?.addEventListener('click', () => updateOrange(1));

  // Animate the editorial sections into view and lift featured cards on hover.
  const revealItems = $$('.promise, .editorial, .journal-shop, .studio');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
    }), { threshold: .12 });
    revealItems.forEach((item) => { item.classList.add('reveal'); revealObserver.observe(item); });
  } else revealItems.forEach((item) => item.classList.add('is-visible'));

  // Vase colour swatches update the illustration and open the selected finish.
  const vaseModal = $('.home-vase-modal');
  let modalVaseFinish = 'Amber';
  let modalVaseColor = '#cf9569';
  let modalVaseQty = 1;
  const updateVaseModal = () => {
    $('.home-modal-finish').textContent = `Finish: ${modalVaseFinish}`;
    $('.home-vase-image').alt = `${modalVaseFinish} bud vase`;
    $('.home-modal-quantity').textContent = String(modalVaseQty);
    $('.home-modal-price').textContent = `$${48 * modalVaseQty}`;
    $('.home-modal-add').textContent = `Add — $${48 * modalVaseQty}`;
  };
  const openVaseModal = () => {
    modalVaseFinish = $('.finish-label').textContent.replace('Finish: ', '');
    const selected = $('.color-dots button.selected, .image-finish-choice.selected');
    modalVaseColor = selected?.dataset.color || '#cf9569';
    modalVaseQty = 1;
    updateVaseModal();
    if (!vaseModal.open) vaseModal.showModal();
  };
  $$('.color-dots button, .image-finish-choice').forEach((button) => button.addEventListener('click', () => {
    $$('.color-dots button, .image-finish-choice').forEach((dot) => {
      const selected = dot.dataset.name === button.dataset.name;
      dot.classList.toggle('selected', selected);
      dot.setAttribute('aria-pressed', String(selected));
    });
    $$('.finish-label').forEach((label) => { label.textContent = `Finish: ${button.dataset.name}`; });
    const imageLabel = $('.image-finish-label');
    if (imageLabel) imageLabel.textContent = `Finish: ${button.dataset.name}`;
    $('.product-scene').style.setProperty('--vase-color', button.dataset.color);
    openVaseModal();
  }));
  $('.home-vase-close')?.addEventListener('click', () => vaseModal.close());
  vaseModal?.addEventListener('click', (event) => { if (event.target === vaseModal) vaseModal.close(); });
  $('.home-quantity-minus')?.addEventListener('click', () => { modalVaseQty = Math.max(1, modalVaseQty - 1); updateVaseModal(); });
  $('.home-quantity-plus')?.addEventListener('click', () => { modalVaseQty += 1; updateVaseModal(); });

  const addHomeProduct = (button, product, finish = '') => {
    if (!window.CitraStore) return;
    window.CitraStore.addItem(product, 1, finish);
    window.CitraCartDrawer?.render();
    const cartDrawer = $('.cart-drawer');
    cartDrawer?.classList.add('is-open');
    cartDrawer?.setAttribute('aria-hidden', 'false');
    $('.cart-backdrop')?.classList.add('is-open');
    document.body.classList.add('drawer-open');

    if (button.classList.contains('image-add-bowl') || button.classList.contains('image-add-vase')) {
      const previousLabel = button.getAttribute('aria-label');
      button.setAttribute('aria-label', `${product.name} added to bag`);
      window.setTimeout(() => { if (button.isConnected) button.setAttribute('aria-label', previousLabel); }, 1200);
      return;
    }

    const previousText = button.textContent;
    const previousLabel = button.getAttribute('aria-label');
    button.textContent = 'Added';
    button.setAttribute('aria-label', `${product.name} added to bag`);
    window.setTimeout(() => {
      if (!button.isConnected) return;
      button.textContent = previousText;
      if (previousLabel) button.setAttribute('aria-label', previousLabel);
      else button.removeAttribute('aria-label');
    }, 1200);
  };

  $$('.add-vase, .image-add-vase').forEach((button) => button.addEventListener('click', () => {
    const finish = $('.finish-label').textContent.replace('Finish: ', '');
    addHomeProduct(button, { id: 'amber-bud-vase', name: 'Amber bud vase', price: 48 }, finish);
  }));
  $('.home-modal-add')?.addEventListener('click', () => {
    if (!window.CitraStore) return;
    window.CitraStore.addItem({ id: 'amber-bud-vase', name: 'Amber bud vase', price: 48 }, modalVaseQty, modalVaseFinish);
    vaseModal.close();
    const drawer = $('.cart-drawer');
    drawer?.classList.add('is-open'); drawer?.setAttribute('aria-hidden', 'false');
    $('.cart-backdrop')?.classList.add('is-open'); document.body.classList.add('drawer-open');
  });
  $$('.add-bowl, .image-add-bowl').forEach((button) => button.addEventListener('click', () => addHomeProduct(button, { id: 'citrus-serving-bowl', name: 'Citrus serving bowl', price: 56 })));
  $('.add-set')?.addEventListener('click', (event) => addHomeProduct(event.currentTarget, { id: 'morning-ritual-set', name: 'Morning set', price: 96 }));

  $$('.details-button, .image-details-button').forEach((button) => button.addEventListener('click', () => { window.location.href = 'shop.html?product=amber-bud-vase'; }));

  // Expand the journal snippet and report an updated reading time.
  const readButton = $('.read-toggle');
  readButton?.addEventListener('click', () => {
    const expanded = readButton.getAttribute('aria-expanded') === 'true';
    readButton.setAttribute('aria-expanded', String(!expanded));
    $('.extra-tips').hidden = expanded;
    $('.tips-list').hidden = false;
    readButton.textContent = expanded ? 'Read the journal' : 'Show less';
    $('.reading-time').textContent = expanded ? '05 min' : '07 min';
  });

  // Validate email and remember subscriptions in this browser.
  const form = $('.newsletter form');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = $('#email');
    const message = $('.form-message');
    const email = input.value.trim().toLowerCase();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!valid) { message.textContent = 'Please enter a valid email address.'; message.className = 'form-message error'; input.focus(); return; }
    let saved = sessionEmails;
    try {
      const stored = JSON.parse(localStorage.getItem('citra-newsletter-emails') || '[]');
      if (Array.isArray(stored)) saved = stored;
    } catch { /* Keep duplicate checks working for this page view. */ }
    sessionEmails = saved;
    if (saved.includes(email)) { message.textContent = "You're already on the list!"; message.className = 'form-message'; return; }
    saved.push(email);
    sessionEmails = saved;
    try { localStorage.setItem('citra-newsletter-emails', JSON.stringify(saved)); } catch { /* Confirm the signup for this visit if storage is unavailable. */ }
    message.textContent = 'Welcome! Check your inbox for a little hello from us.';
    message.className = 'form-message success';
    form.reset();
  });

  $('.current-year').textContent = String(new Date().getFullYear());
})();
