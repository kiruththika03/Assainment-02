(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const products = [
    { id:'amber-bud-vase', name:'Amber bud vase', category:'vases', price:48, rating:4.9, badge:'Studio pick', description:'Hand-glazed stoneware, 14cm. Perfect for a single stem or dried grass.', size:'14cm × 8cm', material:'Stoneware', color:'#c98c60', shape:'bud', artImage:'images/shop-products/amber-bud-vase.png' },
    { id:'chalk-moon-vase', name:'Chalk moon vase', category:'vases', price:64, rating:4.8, badge:'Bestseller', description:'A round, chalky white vessel with a matte mineral glaze. Made for olive branches.', size:'22cm × 22cm', material:'Stoneware', color:'#e9e7df', shape:'round', artImage:'images/shop-products/chalk-moon-vase.png', modalImage:'images/shop-products/chalk-moon-modal.png' },
    { id:'peach-column-vase', name:'Peach column vase', category:'vases', price:42, rating:4.6, badge:'New', description:'Tall and slender in soft peach clay. Lovely in pairs on a shelf.', size:'20cm × 9cm', material:'Peach clay', color:'#efb295', shape:'column', artImage:'images/shop-products/peach-column-vase.png' },
    { id:'citrus-serving-bowl', name:'Citrus serving bowl', category:'tableware', price:56, rating:4.9, badge:'New', description:'A generous hand-thrown bowl for fruit, shared meals and sunny tables.', size:'24cm × 10cm', material:'Stoneware', color:'#f7f5ef', shape:'bowl', artImage:'images/shop-products/citrus-serving-bowl.png' },
    { id:'slow-morning-cup', name:'Slow morning cup', category:'tableware', price:28, rating:4.7, badge:'Handmade', description:'A comfortable everyday cup with a softly speckled satin glaze.', size:'9cm × 8cm', material:'Stoneware', color:'#ede8df', shape:'cup', artImage:'images/shop-products/slow-morning-cup.png' },
    { id:'orange-peel-dish', name:'Orange peel dish', category:'tableware', price:24, rating:4.6, badge:'Studio pick', description:'A small sculptural dish finished in a warm citrus glaze.', size:'12cm × 3cm', material:'Stoneware', color:'#f58b38', shape:'dish', artImage:'images/shop-products/orange-peel-dish.png' },
    { id:'golden-hour-candle', name:'Golden hour candle', category:'candles', price:24, rating:4.8, badge:'Bestseller', description:'Soy wax pillar scented with neroli, bergamot and warm amber.', size:'220g · 40h', material:'Soy wax', color:'#eac3a7', shape:'candle', artImage:'images/shop-products/golden-hour-candle.png' },
    { id:'orange-peel-tin', name:'Orange peel tin', category:'candles', price:16, rating:4.4, badge:'', description:'A travel tin candle that smells like peeling a fresh orange.', size:'120g · 25h', material:'Soy wax', color:'#eee4d6', shape:'candle', artImage:'images/shop-products/orange-peel-tin.png' },
    { id:'dried-pampas-bundle', name:'Dried pampas bundle', category:'botanicals', price:22, rating:4.6, badge:'', description:'Fluffy, naturally dried pampas stems that last for years.', size:'45cm bundle', material:'Dried botanicals', color:'#f1d0bb', shape:'stems', artImage:'images/shop-products/dried-pampas-bundle.png' },
    { id:'olive-stem-bunch', name:'Olive stem bunch', category:'botanicals', price:28, rating:4.7, badge:'New', description:'Preserved olive branches with silvery green leaves.', size:'45cm bunch', material:'Preserved foliage', color:'#87956b', shape:'stems', artImage:'images/shop-products/olive-stem-bunch.png' },
    { id:'dried-citrus-garland', name:'Dried citrus garland', category:'botanicals', price:19, rating:4.9, badge:'', description:'Slow-dried orange slices strung on cotton twine. Smells like the holidays.', size:'50cm garland', material:'Dried botanicals', color:'#f3923d', shape:'stems', artImage:'images/shop-products/dried-citrus-garland.png' },
    { id:'morning-ritual-set', name:'Morning set', category:'sets', price:96, rating:5.0, badge:'Save 15%', description:'Two morning cups, a trinket dish and a candle — the full slow-morning ritual.', size:'5 pieces', material:'Ceramic & soy wax', color:'#e8d7c5', shape:'set', artImage:'images/shop-products/morning-set.png' }
  ];
  const categoryNames = { all:'All', vases:'Vases', tableware:'Tableware', candles:'Candles', botanicals:'Botanicals', sets:'Sets' };
  const savedWishes = () => { try { return JSON.parse(localStorage.getItem('citra-wishlist') || '[]'); } catch { return []; } };
  let wishes = savedWishes();
  let activeCategory = 'all';
  let modalProduct = null;
  let modalQty = 1;
  let queryForHighlight = '';
  const searchInput = $('#product-search');
  const categoryButtons = $$('.category-button');
  const grid = $('.product-grid');
  const priceInput = $('#max-price');
  const priceOutput = $('output[for="max-price"]');
  const sortInput = $('#sort-products');
  const wishlistOnly = $('#wishlist-only');
  const clearButton = $('.clear-filters');
  const modal = $('.product-modal');
  const menuButton = $('.menu-toggle');
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    $('#main-nav').classList.toggle('is-open', open);
  });
  $$('.nav a').forEach((link) => link.addEventListener('click', () => { menuButton.setAttribute('aria-expanded','false'); $('#main-nav').classList.remove('is-open'); }));

  const persistWishes = () => { try { localStorage.setItem('citra-wishlist', JSON.stringify(wishes)); } catch { /* Keep current wishes available for this page view. */ } };
  const toggleWish = (product) => {
    wishes = wishes.includes(product.id) ? wishes.filter((id) => id !== product.id) : [...wishes, product.id];
    persistWishes(); render();
    if (modalProduct?.id === product.id) updateModalWish();
  };
  const artClass = (shape) => `product-illustration shape-${shape}`;
  const productMarkup = (product) => {
    const wished = wishes.includes(product.id);
    const safeQuery = queryForHighlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const highlightedName = safeQuery ? product.name.replace(new RegExp(`(${safeQuery})`, 'ig'), '<mark>$1</mark>') : product.name;
    return `<article class="shop-product-card" data-product="${product.id}">
      <div class="shop-product-art ${product.artImage?'has-art-reference':''}">${product.artImage?`<img class="shop-art-reference" src="${product.artImage}" alt="">`:''}${product.badge?`<span class="product-badge">${product.badge}</span>`:''}<button class="wish-button ${wished?'is-wished':''}" type="button" aria-label="${wished?'Remove':'Add'} ${product.name} ${wished?'from':'to'} wishlist" aria-pressed="${wished}" data-action="wish">${wished?'♥':'♡'}</button><div class="${artClass(product.shape)}" style="--product-color:${product.color}" aria-hidden="true"></div></div>
      <div class="shop-product-info"><p class="eyebrow">${categoryNames[product.category]}</p><h2>${highlightedName}</h2><p class="shop-rating">★ ${product.rating.toFixed(1)}</p><p class="shop-description">${product.description}</p><div class="shop-product-foot"><strong>$${product.price}</strong><div><button type="button" class="view-product" data-action="view">View</button><button type="button" class="add-product" data-action="add">Add</button></div></div></div>
    </article>`;
  };
  const render = () => {
    const query = searchInput.value.trim().toLowerCase();
    queryForHighlight = query;
    const maxPrice = Number(priceInput.value);
    let visible = products.filter((p) => (activeCategory === 'all' || p.category === activeCategory) && p.price <= maxPrice && (!wishlistOnly.checked || wishes.includes(p.id)) && (!query || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query)));
    const sort = sortInput.value;
    if (sort === 'price-low') visible.sort((a,b) => a.price-b.price);
    if (sort === 'price-high') visible.sort((a,b) => b.price-a.price);
    if (sort === 'rating') visible.sort((a,b) => b.rating-a.rating);
    if (sort === 'name') visible.sort((a,b) => a.name.localeCompare(b.name));
    grid.innerHTML = visible.map(productMarkup).join('');
    $('.result-count').textContent = `${visible.length} of ${products.length} pieces`;
    $('.wishlist-count').textContent = `(${wishes.length})`;
    $('.shop-empty').hidden = visible.length > 0;
    grid.hidden = visible.length === 0;
    clearButton.hidden = activeCategory === 'all' && maxPrice === 100 && !query && !wishlistOnly.checked;
    categoryButtons.forEach((button) => {
      button.classList.toggle('active', button.dataset.category === activeCategory);
      button.querySelector('span').textContent = ` ${button.dataset.category === 'all' ? products.length : products.filter((p) => p.category === button.dataset.category).length}`;
    });
  };
  const resetFilters = () => { activeCategory='all'; priceInput.value='100'; searchInput.value=''; sortInput.value='featured'; wishlistOnly.checked=false; $('.shop-hero').classList.remove('wishlist-hero'); render(); };
  const openProduct = (product) => {
    modalProduct = product; modalQty = 1;
    $('.modal-category').textContent = categoryNames[product.category];
    $('.modal-rating span').textContent = product.rating.toFixed(1);
    $('#modal-title').textContent = product.name;
    $('.modal-price').textContent = `$${product.price}`;
    $('.modal-description').textContent = product.description;
    $('.modal-size').textContent = product.size;
    $('.modal-material').textContent = product.material;
    $('.modal-product-scene').className = `product-scene modal-product-scene ${artClass(product.shape)}`;
    $('.modal-product-scene').style.setProperty('--product-color', product.color);
    const modalReference = $('.modal-reference');
    if (product.modalImage) {
      modalReference.src = product.modalImage;
      modalReference.alt = `${product.name} product image`;
    } else {
      modalReference.removeAttribute('src');
      modalReference.alt = '';
    }
    $('.modal-visual').classList.toggle('has-modal-reference', Boolean(product.modalImage));
    $('.modal-quantity').textContent = '1';
    updateModalTotal();
    updateModalWish();
    if (!modal.open) modal.showModal();
    const url = new URL(window.location.href); url.searchParams.set('product', product.id); history.replaceState({}, '', url);
  };
  const updateModalWish = () => {
    const button = $('.modal-wish'); const wished = wishes.includes(modalProduct?.id);
    button.classList.toggle('is-wished', wished); button.textContent = wished ? '♥' : '♡'; button.setAttribute('aria-pressed', String(wished)); button.setAttribute('aria-label', wished ? 'Remove from wishlist' : 'Add to wishlist');
  };
  const updateModalTotal = () => {
    const total = modalProduct.price * modalQty;
    $('.modal-price').textContent = `$${total}`;
    $('.modal-add').textContent = `Add — $${total}`;
  };
  const closeModal = () => {
    if (modal.open) modal.close();
    const url = new URL(window.location.href); url.searchParams.delete('product'); history.replaceState({}, '', url);
  };
  const addCurrentProduct = () => {
    if (!modalProduct) return;
    window.CitraStore.addItem(modalProduct, modalQty);
    closeModal(); window.CitraCartDrawer?.open();
  };

  categoryButtons.forEach((button) => button.addEventListener('click', () => { activeCategory=button.dataset.category; render(); }));
  [searchInput, priceInput, sortInput, wishlistOnly].forEach((input) => input.addEventListener('input', () => {
    if (input === priceInput) priceOutput.value = `$${priceInput.value}`;
    render();
  }));
  clearButton.addEventListener('click', resetFilters);
  $('.clear-empty').addEventListener('click', resetFilters);
  grid.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]'); if (!action) return;
    const card = action.closest('[data-product]'); const product = products.find((p) => p.id === card.dataset.product);
    if (action.dataset.action === 'wish') toggleWish(product);
    if (action.dataset.action === 'view') openProduct(product);
    if (action.dataset.action === 'add') {
      if (!window.CitraStore || !product) return;
      window.CitraStore.addItem(product);
      window.CitraCartDrawer?.render();
      const cartDrawer = $('.cart-drawer');
      cartDrawer?.classList.add('is-open');
      cartDrawer?.setAttribute('aria-hidden', 'false');
      $('.cart-backdrop')?.classList.add('is-open');
      document.body.classList.add('drawer-open');
      action.textContent = 'Added';
      action.setAttribute('aria-label', `${product.name} added to bag`);
      window.setTimeout(() => {
        if (!action.isConnected) return;
        action.textContent = 'Add';
        action.setAttribute('aria-label', `Add ${product.name} to bag`);
      }, 1200);
    }
  });
  $('.modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
  $('.quantity-minus').addEventListener('click', () => { modalQty=Math.max(1,modalQty-1); $('.modal-quantity').textContent=String(modalQty); updateModalTotal(); });
  $('.quantity-plus').addEventListener('click', () => { modalQty++; $('.modal-quantity').textContent=String(modalQty); updateModalTotal(); });
  $('.modal-wish').addEventListener('click', () => toggleWish(modalProduct));
  $('.modal-add').addEventListener('click', addCurrentProduct);
  modal.addEventListener('close', () => { const url=new URL(window.location.href); if(url.searchParams.has('product')){url.searchParams.delete('product');history.replaceState({},'',url);} });

  const params = new URLSearchParams(location.search);
  if (params.get('cat') && categoryNames[params.get('cat')]) activeCategory=params.get('cat');
  const queryProduct = products.find((p) => p.id === params.get('product'));
  render();
  $('.current-year').textContent=String(new Date().getFullYear());
  if (queryProduct) openProduct(queryProduct);
})();
