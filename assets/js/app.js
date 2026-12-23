const WHATSAPP_NUMBER = '233543654176';

    const PRODUCTS = [
      {
        id: 'pb-01',
        name: 'Satin Midi Dress',
        category: 'gowns',
        categoryLabel: 'Gowns & Dresses',
        badge: 'Best Seller',
        price: 280,
        image: 'assets/images/Satin Midi Dress.jpg'
      },
      {
        id: 'pb-02',
        name: 'Ankara Print Gown',
        category: 'gowns',
        categoryLabel: 'Gowns & Dresses',
        badge: 'New In',
        price: 340,
        image: 'assets/images/Ankara Print Gown.jpg'
      },
      {
        id: 'pb-03',
        name: 'Pleated Maxi Dress',
        category: 'gowns',
        categoryLabel: 'Gowns & Dresses',
        price: 310,
        image: 'assets/images/Pleated Maxi Dress.jpg'
      },
      {
        id: 'pb-04',
        name: 'Linen Two-Piece Set',
        category: 'tops',
        categoryLabel: 'Tops & Two-Piece Sets',
        badge: 'Best Seller',
        price: 260,
        image: 'assets/images/Linen Two-Piece Set.jpg'
      },
      {
        id: 'pb-05',
        name: 'Silk Blend Blouse',
        category: 'tops',
        categoryLabel: 'Tops & Two-Piece Sets',
        price: 185,
        image: 'assets/images/Silk Blend Blouse.webp'
      },
      {
        id: 'pb-06',
        name: 'Tailored Co-ord Set',
        category: 'tops',
        categoryLabel: 'Tops & Two-Piece Sets',
        badge: 'New In',
        price: 295,
        image: 'assets/images/Tailored Co-ord Set.jpg'
      },
      {
        id: 'pb-07',
        name: 'Structured Leather Handbag',
        category: 'bags',
        categoryLabel: 'Bags & Accessories',
        badge: 'Limited',
        price: 240,
        image: 'assets/images/leather-tote.jpg'
      },
      {
        id: 'pb-08',
        name: 'Mini Crossbody Bag',
        category: 'bags',
        categoryLabel: 'Bags & Accessories',
        price: 165,
        image: 'assets/images/crossbody-bag.jpg'
      },
      {
        id: 'pb-09',
        name: 'Statement Clutch',
        category: 'bags',
        categoryLabel: 'Bags & Accessories',
        price: 140,
        image: 'assets/images/blush-handbag.jpg'
      },
      {
        id: 'pb-10',
        name: 'Kente-Trim Tote',
        category: 'bags',
        categoryLabel: 'Bags & Accessories',
        badge: 'Best Seller',
        price: 210,
        image: 'assets/images/leather-tote.jpg'
      },
      {
        id: 'pb-11',
        name: 'Premium Cotton Fabric (3 Yards)',
        category: 'fabrics',
        categoryLabel: 'Fabrics & Custom Styles',
        badge: 'Custom Fit',
        price: 120,
        image: 'assets/images/Premium Cotton Fabric (3 Yards).jpg'
      },
      {
        id: 'pb-12',
        name: 'Custom Measurement & Styling Session',
        category: 'fabrics',
        categoryLabel: 'Fabrics & Custom Styles',
        badge: 'Custom Fit',
        price: 150,
        image: 'assets/images/Premium Cotton Fabric (3 Yards).jpg'
      }
    ];

    let activeCategory = 'all';
    let searchQuery = '';
    let cart = [];
    let toastTimer = null;
    let lastAddedProductId = null;

    window.addEventListener('DOMContentLoaded', () => {
      bindEvents();
      renderProducts();
      updateCartUI();
      renderPickupUrgency();
      setupMobileOrderBar();
      setupScrollAnimations();
    });

    function bindEvents() {
      document.getElementById('desktopSearchInput').addEventListener('input', event => {
        handleSearch(event.target.value);
      });
      document.getElementById('mobileSearchInput').addEventListener('input', event => {
        handleSearch(event.target.value);
      });

      document.getElementById('navCartButton').addEventListener('click', () => toggleCartDrawer(true));
      document.getElementById('mobileMenuButton').addEventListener('click', toggleMobileMenu);
      document.getElementById('resetFiltersButton').addEventListener('click', resetFilters);
      document.getElementById('cartOverlay').addEventListener('click', () => toggleCartDrawer(false));
      document.getElementById('closeCartButton').addEventListener('click', () => toggleCartDrawer(false));
      document.getElementById('browseCatalogButton').addEventListener('click', () => {
        toggleCartDrawer(false);
        document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
      });
      document.getElementById('checkoutButton').addEventListener('click', checkoutViaWhatsApp);

      document.querySelectorAll('.mobile-menu-link').forEach(link => {
        link.addEventListener('click', toggleMobileMenu);
      });
      document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
      });
      document.querySelectorAll('[data-category-link]').forEach(button => {
        button.addEventListener('click', () => {
          setCategory(button.dataset.categoryLink);
          document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
        });
      });
      document.querySelectorAll('input[name="fulfillment"]').forEach(input => {
        input.addEventListener('change', updateFulfillmentNote);
      });

      document.addEventListener('error', event => {
        if (!(event.target instanceof HTMLImageElement) ||
          !event.target.matches('img[data-fallback]') ||
          event.target.dataset.fallbackApplied) return;
        event.target.dataset.fallbackApplied = 'true';
        event.target.src = 'assets/images/placeholder.jpg';
      }, true);

      document.getElementById('productGrid').addEventListener('click', event => {
        const button = event.target.closest('[data-add-to-cart]');
        if (button) addToCart(button.dataset.addToCart, button.closest('.product-card'));
        const quickView = event.target.closest('[data-quick-view]');
        if (quickView) openQuickView(quickView.dataset.quickView);
      });

      document.getElementById('cartItemsContainer').addEventListener('click', event => {
        const button = event.target.closest('[data-update-qty]');
        if (button) updateQty(button.dataset.updateQty, Number(button.dataset.delta));
      });

      document.getElementById('toastUndo').addEventListener('click', undoLastAdd);
      document.getElementById('quickViewClose').addEventListener('click', closeQuickView);
      document.getElementById('quickViewModal').addEventListener('click', event => {
        if (event.target.id === 'quickViewModal') closeQuickView();
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeQuickView();
      });
    }

    function formatGHS(n) {
      return 'GH₵' + Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    function showToast(msg, canUndo = false) {
      const toast = document.getElementById('toastBanner');
      const undo = document.getElementById('toastUndo');
      document.getElementById('toastMessage').textContent = msg;
      undo.classList.toggle('hidden', !canUndo);
      toast.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none');
      toast.classList.add('opacity-100', 'translate-y-0');

      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
        toast.classList.remove('opacity-100', 'translate-y-0');
      }, 2600);
    }

    function setCategory(category) {
      activeCategory = category;
      document.querySelectorAll('.filter-btn').forEach(btn => {
        const isMatch = btn.dataset.category === category;
        const layout = btn.dataset.category === 'all' ? '' : ' flex items-center gap-1.5';
        btn.className = isMatch
          ? `filter-btn shrink-0 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all bg-royal text-white shadow-royal-glow border border-royal${layout}`
          : `filter-btn shrink-0 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all bg-white text-slate-700 hover:text-royal border border-slate-200 hover:border-royal${layout}`;
      });
      renderProducts();
    }

    function handleSearch(val) {
      searchQuery = val.trim().toLowerCase();
      const dInput = document.getElementById('desktopSearchInput');
      const mInput = document.getElementById('mobileSearchInput');
      if (dInput && dInput.value !== val) dInput.value = val;
      if (mInput && mInput.value !== val) mInput.value = val;
      renderProducts();
    }

    function resetFilters() {
      searchQuery = '';
      document.getElementById('desktopSearchInput').value = '';
      document.getElementById('mobileSearchInput').value = '';
      setCategory('all');
    }

    function renderProducts() {
      const grid = document.getElementById('productGrid');
      const empty = document.getElementById('emptyCatalogState');
      const countBadge = document.getElementById('catalogCountBadge');

      const filtered = PRODUCTS.filter(item => {
        const matchCat = activeCategory === 'all' || item.category === activeCategory;
        const matchSearch = !searchQuery ||
          item.name.toLowerCase().includes(searchQuery) ||
          item.categoryLabel.toLowerCase().includes(searchQuery);
        return matchCat && matchSearch;
      });

      countBadge.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? 'item' : 'items'}`;

      if (filtered.length === 0) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        return;
      }

      empty.classList.add('hidden');
      grid.innerHTML = filtered.map((item, index) => {
        const badgeText = item.badge || '';

        return `
          <article class="product-card reveal reveal-scale group flex flex-col" style="--reveal-delay:${Math.min(index, 7) * 55}ms">
            <div class="product-image relative">
              <img
                src="${item.image}"
                alt="${item.name}"
                loading="lazy"
                data-fallback
                class="product-image-main object-center"
              />
              <img
                src="${item.image}"
                alt=""
                aria-hidden="true"
                loading="lazy"
                data-fallback
                class="product-image-alt object-center"
              />
              ${badgeText ? `<span class="product-badge absolute top-3 left-3">${badgeText}</span>` : ''}
              <button type="button" data-quick-view="${item.id}" class="quick-view" aria-label="Quick view ${item.name}">Quick view</button>
            </div>

            <div class="product-card-body flex-1 flex flex-col justify-between space-y-4">
              <div>
                <p class="product-category">${item.categoryLabel}</p>
                <h3 class="product-title font-display mt-1">
                  ${item.name}
                </h3>
                <p class="product-price mt-2">
                  ${formatGHS(item.price)}
                </p>
              </div>

              <button
                data-add-to-cart="${item.id}"
                class="add-to-bag transition-all flex items-center justify-center gap-2"
              >
                <i class="bi bi-bag text-base"></i>
                <span>Add to Bag</span>
              </button>
            </div>
          </article>
        `;
      }).join('');

      setupRevealTargets();

    }

    let revealObserver;

    function setupScrollAnimations() {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) {
        document.querySelectorAll('.reveal').forEach(element => element.classList.add('is-visible'));
        return;
      }

      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });

      setupRevealTargets();
      setupHeroPeek();
    }

    function setupRevealTargets() {
      document.querySelectorAll('.reveal:not(.is-visible)').forEach(element => {
        if (revealObserver) revealObserver.observe(element);
      });
    }

    function setupHeroPeek() {
      const hero = document.querySelector('.hero');
      const visual = document.querySelector('.hero-bento');
      if (!hero || !visual || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      hero.classList.add('hero-ready');
      requestAnimationFrame(() => hero.classList.add('hero-animated'));

      let ticking = false;
      window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const rect = hero.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            visual.style.setProperty('--hero-peek', `${Math.min(18, Math.max(-8, rect.top * -0.025))}px`);
          }
          ticking = false;
        });
      }, { passive: true });
    }

    function addToCart(productId, card) {
      const product = PRODUCTS.find(p => p.id === productId);
      if (!product) return;

      const existing = cart.find(c => c.id === productId);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ ...product, qty: 1 });
      }
      updateCartUI();
      lastAddedProductId = product.id;
      animateFlyToBag(product.image, card);
      pulseBag();
      showToast(`Added — ${product.name}`, true);
    }

    function updateQty(productId, delta) {
      const idx = cart.findIndex(c => c.id === productId);
      if (idx === -1) return;
      cart[idx].qty += delta;
      if (cart[idx].qty <= 0) {
        cart.splice(idx, 1);
      }
      updateCartUI();
    }

    function updateFulfillmentNote() {
      const selected = document.querySelector('input[name="fulfillment"]:checked')?.value || '';
      const note = document.getElementById('deliveryNote');
      note.textContent = selected.includes('Sunyani')
        ? 'Sunyani Pick-Up / Walk-In'
        : 'Nationwide Doorstep Delivery';
    }

    function updateCartUI() {
      const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

      document.getElementById('navCartCount').textContent = totalItems;
      document.getElementById('drawerItemCount').textContent = totalItems;
      document.getElementById('drawerHeaderCount').textContent = totalItems;
      document.getElementById('drawerSubtotal').textContent = formatGHS(subtotal);
      document.querySelector('.mob-count').textContent = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;
      document.querySelector('.mob-total').textContent = formatGHS(subtotal);
      document.querySelector('.mobile-orderbar .wa-btn').href = cart.length
        ? buildWhatsAppUrl(buildCartMessage())
        : 'https://wa.me/233543654176';

      const container = document.getElementById('cartItemsContainer');
      const empty = document.getElementById('emptyCartMessage');
      const form = document.getElementById('checkoutDetailsSection');
      const footer = document.getElementById('cartFooter');

      if (cart.length === 0) {
        container.innerHTML = '';
        empty.classList.remove('hidden');
        form.classList.add('hidden');
        footer.classList.add('hidden');
        return;
      }

      empty.classList.add('hidden');
      form.classList.remove('hidden');
      footer.classList.remove('hidden');

      container.innerHTML = cart.map(item => `
        <div class="drawer-item flex items-center gap-3.5 p-3">
          <img
            src="${item.image}"
            alt="${item.name}"
            data-fallback
            loading="lazy"
            class="drawer-thumb shrink-0"
          />
          <div class="flex-1 min-w-0">
            <h5 class="drawer-title truncate">${item.name}</h5>
            <p class="drawer-unit-price mt-0.5">${formatGHS(item.price)}</p>
            <div class="drawer-stepper mt-2">
              <button aria-label="Decrease ${item.name} quantity" data-update-qty="${item.id}" data-delta="-1" class="font-bold">−</button>
              <span class="text-xs font-bold min-w-[18px] text-center">${item.qty}</span>
              <button aria-label="Increase ${item.name} quantity" data-update-qty="${item.id}" data-delta="1" class="font-bold">+</button>
            </div>
          </div>
          <div class="text-right shrink-0">
            <p class="font-bold text-xs sm:text-sm text-royal-deep">${formatGHS(item.price * item.qty)}</p>
            <button data-update-qty="${item.id}" data-delta="-${item.qty}" class="drawer-remove mt-1">Remove</button>
          </div>
        </div>
      `).join('');
    }

    function checkoutViaWhatsApp() {
      if (cart.length === 0) return;

      const nameEl = document.getElementById('customerName');
      const phoneEl = document.getElementById('customerPhone');
      const locationEl = document.getElementById('customerLocation');
      const preferredTimeEl = document.getElementById('customerPreferredTime');
      const fulfillment = document.querySelector('input[name="fulfillment"]:checked')?.value || 'Sunyani Pick-Up / Walk-In';

      const name = nameEl.value.trim();
      const phone = phoneEl.value.trim();
      const location = locationEl.value.trim();
      const preferredTime = preferredTimeEl.value.trim();

      if (!name || !phone || !location || !preferredTime) {
        showToast('Please complete your name, phone, location, and preferred time');
        if (!name) nameEl.focus();
        else if (!phone) phoneEl.focus();
        else if (!location) locationEl.focus();
        else preferredTimeEl.focus();
        return;
      }

      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
      const message = buildCartMessage(name, fulfillment, location, preferredTime);
      const url = buildWhatsAppUrl(message);
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      link.remove();
    }

    function toggleCartDrawer(open) {
      const overlay = document.getElementById('cartOverlay');
      const drawer = document.getElementById('cartDrawer');
      if (open) {
        overlay.classList.remove('hidden');
        requestAnimationFrame(() => drawer.classList.remove('translate-x-full'));
      } else {
        drawer.classList.add('translate-x-full');
        setTimeout(() => overlay.classList.add('hidden'), 280);
      }
    }

    function toggleMobileMenu() {
      const drawer = document.getElementById('mobileMenuDrawer');
      const button = document.getElementById('mobileMenuButton');
      const isOpen = drawer.classList.toggle('hidden') === false;
      button.setAttribute('aria-expanded', String(isOpen));
    }

    function buildCartMessage(name = '', fulfillment = 'Sunyani Pick-Up / Walk-In', location = '', preferredTime = '') {
      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
      const lines = cart.map(item =>
        `• ${item.qty}x ${item.name} — ${formatGHS(item.price * item.qty)}`
      ).join('\n');
      const fulfillmentLabel = fulfillment.includes('Sunyani')
        ? 'Sunyani Pick-Up'
        : 'Nationwide Doorstep Delivery';
      return `Hello Peace Butiq, I'd like to order:\n${lines}\nSubtotal: ${formatGHS(subtotal)}\nFulfillment: ${fulfillmentLabel}\nName: ${name}\nLocation / Delivery Address: ${location}\nPreferred time (8:00 AM – 9:00 PM): ${preferredTime}`;
    }

    function buildWhatsAppUrl(message) {
      return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    }

    function animateFlyToBag(imageUrl, card) {
      const source = card?.querySelector('.product-image img');
      const bag = document.getElementById('navCartButton');
      if (!source || !bag) return;
      const start = source.getBoundingClientRect();
      const end = bag.getBoundingClientRect();
      const clone = document.createElement('img');
      clone.src = imageUrl;
      clone.className = 'fly-image';
      clone.style.left = `${start.left + start.width / 2 - 24}px`;
      clone.style.top = `${start.top + start.height / 2 - 24}px`;
      document.body.appendChild(clone);
      const dx = end.left + end.width / 2 - (start.left + start.width / 2);
      const dy = end.top + end.height / 2 - (start.top + start.height / 2);
      clone.animate([
        { transform:'translate(0,0) scale(1)', opacity:1 },
        { transform:`translate(${dx * .45}px,${dy * .25 - 70}px) scale(.8)`, opacity:.9, offset:.45 },
        { transform:`translate(${dx}px,${dy}px) scale(.25)`, opacity:0 }
      ], { duration:450, easing:'cubic-bezier(.2,.7,.3,1)', fill:'forwards' }).finished.then(() => clone.remove());
    }

    function pulseBag() {
      const count = document.getElementById('navCartCount');
      count.classList.remove('bag-pulse');
      void count.offsetWidth;
      count.classList.add('bag-pulse');
    }

    function undoLastAdd() {
      if (!lastAddedProductId) return;
      const item = cart.find(product => product.id === lastAddedProductId);
      if (item) {
        item.qty -= 1;
        if (item.qty <= 0) cart = cart.filter(product => product.id !== lastAddedProductId);
      }
      updateCartUI();
      lastAddedProductId = null;
      document.getElementById('toastUndo').classList.add('hidden');
    }

    function renderPickupUrgency() {
      const hour = new Date().getHours();
      const isOpen = hour >= 8 && hour < 21;
      document.getElementById('pickupUrgency').textContent = isOpen
        ? 'Open 8:00 AM – 9:00 PM · Sunyani walk-ins & pick-up'
        : 'Closed now · Opens 8:00 AM';
    }

    function getProductDescription(item) {
      const descriptions = {
        gowns:'A timeless statement piece designed for polished, confident style.',
        tops:'A versatile boutique set or blouse made for effortless styling.',
        bags:'A polished everyday carry piece with practical storage.',
        fabrics:'Quality fabric and custom styling for a look made for you.'
      };
      return descriptions[item.category] || 'A Peace Butiq piece selected for timeless style.';
    }

    function openQuickView(productId) {
      const item = PRODUCTS.find(product => product.id === productId);
      if (!item) return;
      document.getElementById('quickViewImage').src = item.image;
      document.getElementById('quickViewImage').alt = item.name;
      document.getElementById('quickViewTitle').textContent = item.name;
      document.getElementById('quickViewDescription').textContent = getProductDescription(item);
      document.getElementById('quickViewOrder').href = buildWhatsAppUrl(
        `Hello Peace Butiq, I'd like to order:\n• 1x ${item.name} — ${formatGHS(item.price)}\nSubtotal: ${formatGHS(item.price)}\nFulfillment: Sunyani Pick-Up\nName:\nLocation / Delivery Address:\nPreferred time (8:00 AM – 9:00 PM):`
      );
      document.getElementById('quickViewModal').classList.add('open');
    }

    function closeQuickView() {
      document.getElementById('quickViewModal').classList.remove('open');
    }

    function setupMobileOrderBar() {
      const hero = document.querySelector('.hero');
      const orderBar = document.querySelector('.mobile-orderbar');
      if (!hero || !orderBar) return;
      const updateVisibility = () => {
        const passedHero = hero.getBoundingClientRect().bottom <= 0;
        orderBar.classList.toggle('is-visible', passedHero);
      };
      window.addEventListener('scroll', updateVisibility, { passive:true });
      updateVisibility();
    }