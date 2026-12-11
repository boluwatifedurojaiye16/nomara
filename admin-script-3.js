// ==========================================
    // TOP-LEVEL TAB SWITCHER (INSTANT GLOBAL ACCESS)
    // ==========================================
    window.switchTab = function(tabId) {
      if (!tabId) return;
      tabId = String(tabId).toLowerCase().replace('#', '').trim();

      // 1. Hide all panels, activate target panel
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      const targetPanel = document.getElementById('panel-' + tabId);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }

      // 2. Update active states on both sidebar buttons and top pills
      document.querySelectorAll('.nav-button, .tab-pill').forEach(b => {
        if (b.dataset.tab === tabId) {
          b.classList.add('active');
          b.setAttribute('aria-selected', 'true');
        } else {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        }
      });

      // 3. Update URL hash cleanly
      if (location.hash !== '#' + tabId) {
        try {
          history.replaceState(null, null, '#' + tabId);
        } catch (e) {
          location.hash = '#' + tabId;
        }
      }

      // 4. Safely close mobile drawer if open
      const sb = document.getElementById('sidebar');
      const mo = document.getElementById('mobileOverlay');
      if (sb) sb.classList.remove('open');
      if (mo) mo.classList.remove('open');

      // 5. Scroll smoothly to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Auto-sync tab from hash on load & hashchange
    function syncTabFromHash() {
      const h = (location.hash || '').replace('#', '').toLowerCase();
      if (['overview', 'products', 'orders', 'customers', 'analytics', 'marketing'].includes(h)) {
        window.switchTab(h);
      }
    }
    window.addEventListener('hashchange', syncTabFromHash);

    // ==========================================
    // CONSTANTS & SESSION VERIFICATION
    // ==========================================
    const ADMIN_SESSION_KEY = 'nomaraAdminSession';
    const ADMIN_DATA_KEY = 'nomaraAdminDataV2';
    const SUPABASE_CFG = window.NOMARA_SUPABASE || {};
    const supabase = SUPABASE_CFG.client;

    const defaultCatalog = [
      { id: 'p1', name: 'Aurelia Gold Pendant Necklace', category: 'Necklaces', price: 48500, stock: 46, rating: 4.8, new: 1, best: 1, image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=80', sizes: 'S, M, L', colors: 'Gold, Champagne', description: 'A refined pendant necklace crafted for layering and everyday elegance.' },
      { id: 'p2', name: 'Celeste Pearl Earrings', category: 'Earrings', price: 36000, stock: 22, rating: 4.9, new: 1, best: 1, image: 'https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?auto=format&fit=crop&w=900&q=80', sizes: 'One size', colors: 'Pearl, Ivory', description: 'Graceful pearl earrings designed to brighten day-to-evening styling.' },
      { id: 'p3', name: 'Solstice Gold Ring', category: 'Rings', price: 29500, stock: 31, rating: 4.7, new: 1, best: 0, image: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=900&q=80', sizes: '5, 6, 7, 8', colors: 'Gold, Rose Gold', description: 'Statement ring with polished finish for elevated everyday wear.' },
      { id: 'p4', name: 'Élan Crystal Bracelet', category: 'Bracelets', price: 42000, stock: 58, rating: 4.8, new: 1, best: 1, image: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=80', sizes: 'S, M, L', colors: 'Crystal, Gold', description: 'Light-catching bracelet with soft sparkle for effortless glamour.' },
      { id: 'p5', name: 'Lune Pearl Hair Clip', category: 'Hair Clips', price: 18500, stock: 35, rating: 4.6, new: 0, best: 1, image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80', sizes: 'One size', colors: 'Pearl, Gold', description: 'A delicate pearl-encrusted hair clip that elevates any updo or waves.' },
      { id: 'p6', name: 'Marée Gold Anklet', category: 'Anklets', price: 24000, stock: 28, rating: 4.7, new: 0, best: 0, image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=80', sizes: 'S, M, L', colors: 'Gold', description: 'Sleek waterproof gold chain anklet made for effortless summer luxury.' },
      { id: 'p7', name: 'Opale Layered Necklace', category: 'Necklaces', price: 56000, stock: 19, rating: 4.9, new: 0, best: 1, image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=80', sizes: '16", 18"', colors: 'Gold, Opal', description: 'Dual-strand shimmering chain with a luminous opal center pendant.' },
      { id: 'p8', name: 'Soleil Hoop Earrings', category: 'Earrings', price: 31000, stock: 40, rating: 4.6, new: 0, best: 0, image: 'https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?auto=format&fit=crop&w=900&q=80', sizes: '25mm, 35mm', colors: 'Gold', description: 'Classic lightweight hammered hoops with an enduring 18k gold luster.' }
    ];

    const defaultData = {
      products: defaultCatalog,
      orders: [
        { id: 'N-2048', customer: 'Ada Okafor', email: 'ada@nomara.ng', city: 'Lagos', items: 2, total: 97000, status: 'Paid', product: 'Aurelia Gold Pendant Necklace', date: '28 Nov 2026' },
        { id: 'N-2047', customer: 'Ngozi Adebayo', email: 'ngozi@nomara.ng', city: 'Abuja', items: 1, total: 36000, status: 'Packed', product: 'Celeste Pearl Earrings', date: '27 Nov 2026' },
        { id: 'N-2046', customer: 'Mariam Yusuf', email: 'mariam@nomara.ng', city: 'Port Harcourt', items: 3, total: 120000, status: 'Shipped', product: 'Solstice Gold Ring', date: '26 Nov 2026' },
        { id: 'N-2045', customer: 'Tosin Bello', email: 'tosin@nomara.ng', city: 'Ibadan', items: 2, total: 42000, status: 'Paid', product: 'Élan Crystal Bracelet', date: '25 Nov 2026' }
      ],
      customers: [
        { id: 'C-101', name: 'Ada Okafor', email: 'ada@nomara.ng', tier: 'VIP', totalSpend: 97000 },
        { id: 'C-102', name: 'Ngozi Adebayo', email: 'ngozi@nomara.ng', tier: 'Gold', totalSpend: 120000 },
        { id: 'C-103', name: 'Tosin Bello', email: 'tosin@nomara.ng', tier: 'Silver', totalSpend: 42000 }
      ],
      reviews: [
        { customer: 'Ada Okafor', rating: 5, text: 'The Aurelia pendant arrived beautifully packed and feels so luxe.' },
        { customer: 'Mariam Yusuf', rating: 5, text: 'The ring is stunning and the finish is flawless.' },
        { customer: 'Ngozi Adebayo', rating: 4, text: 'Beautiful earrings and fast delivery to Abuja.' }
      ],
      coupons: [
        { code: 'NOMARA10', discount: 10 },
        { code: 'VIP20', discount: 20 }
      ],
      banners: [
        { id: 'b1', title: 'Adorn Your Essence – Holiday Glow', active: true },
        { id: 'b2', title: 'Complimentary Delivery Across Nigeria', active: true }
      ]
    };

    function ensureAdminSession() {
      let sessionVal = localStorage.getItem(ADMIN_SESSION_KEY);
      if (!sessionVal) {
        // Auto-initialize demo admin session for local development
        localStorage.setItem(ADMIN_SESSION_KEY, 'demo');
      }
    }
    ensureAdminSession();

    // ==========================================
    // TOAST NOTIFICATIONS & UTILITIES
    // ==========================================
    const money = v => '₦' + Number(v || 0).toLocaleString('en-NG');

    function showToast(message, type = 'info') {
      const container = document.getElementById('toastContainer');
      if (!container) return;
      const toast = document.createElement('div');
      toast.className = `toast ${type}`;
      toast.innerHTML = `
        <span style="font-size:18px;">${type === 'success' ? '✓' : type === 'error' ? '⚠' : 'ℹ'}</span>
        <span>${message}</span>
      `;
      container.appendChild(toast);
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 300);
      }, 3500);
    }

    function updateLastSyncDisplay() {
      const el = document.getElementById('lastSyncTime');
      if (el) {
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        el.textContent = `Synced at ${timeStr}`;
      }
    }

    // ==========================================
    // DATA PERSISTENCE & LIVE SYNC ENGINE
    // ==========================================
    function loadData() {
      try {
        const raw = localStorage.getItem(ADMIN_DATA_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.products) && parsed.products.length > 0) {
            return parsed;
          }
        }
      } catch (e) {}
      localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(defaultData));
      return JSON.parse(JSON.stringify(defaultData));
    }

    function saveData(data, notify = true) {
      localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(data));
      updateLastSyncDisplay();

      // Cloud state upsert
      if (supabase && SUPABASE_CFG.configured) {
        supabase.from('admin_state')
          .upsert({ id: 'nomara', payload: data }, { onConflict: 'id' })
          .then(({ error }) => {
            if (!error && notify) {
              showToast('Cloud database synchronized', 'success');
            }
          })
          .catch(() => {});
      }
    }

    // Hydrate state from Supabase Cloud
    async function hydrateSupabaseState() {
      if (!supabase || !SUPABASE_CFG.configured) return;
      try {
        const { data, error } = await supabase.from('admin_state').select('payload').eq('id', 'nomara').maybeSingle();
        if (!error && data && data.payload && Array.isArray(data.payload.products)) {
          localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(data.payload));
          renderAll();
          updateLastSyncDisplay();
        }
      } catch (err) {}
    }

    // Live multi-tab synchronization
    window.addEventListener('storage', (e) => {
      if (e.key === ADMIN_DATA_KEY) {
        renderAll();
        showToast('Storefront data updated live from another tab', 'info');
      }
    });

    // Auto-polling every 6 seconds for continuous live data
    setInterval(() => {
      hydrateSupabaseState();
    }, 6000);

    // Mobile Sidebar Drawer
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileOverlay = document.getElementById('mobileOverlay');
    const sidebar = document.getElementById('sidebar');

    function openMobileSidebar() {
      if (sidebar) sidebar.classList.add('open');
      if (mobileOverlay) mobileOverlay.classList.add('open');
    }
    function closeMobileSidebar() {
      if (sidebar) sidebar.classList.remove('open');
      if (mobileOverlay) mobileOverlay.classList.remove('open');
    }

    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openMobileSidebar);
    if (mobileOverlay) mobileOverlay.addEventListener('click', closeMobileSidebar);

    // Wire all tab buttons
    document.querySelectorAll('.nav-button, .tab-pill').forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        window.switchTab(this.dataset.tab);
      });
    });

    // Logout Handlers
    function handleLogout() {
      if (confirm('Are you sure you want to log out of NOMARA Admin?')) {
        localStorage.removeItem(ADMIN_SESSION_KEY);
        if (supabase && SUPABASE_CFG.configured) {
          supabase.auth.signOut().catch(() => {});
        }
        window.location.href = 'admin-login.html';
      }
    }
    const sideLogout = document.getElementById('sidebarLogoutBtn');
    if (sideLogout) sideLogout.addEventListener('click', handleLogout);
    const topLogout = document.getElementById('topbarLogoutBtn');
    if (topLogout) topLogout.addEventListener('click', handleLogout);

    // Manual Sync Button
    const syncBtn = document.getElementById('manualSyncBtn');
    if (syncBtn) {
      syncBtn.addEventListener('click', async function() {
        this.textContent = '↻ Syncing...';
        const data = loadData();
        saveData(data, false);
        await hydrateSupabaseState();
        this.textContent = '↻ Sync';
        showToast('Live state refreshed and synced with cloud', 'success');
      });
    }

    // ==========================================
    // RENDER: OVERVIEW & METRICS
    // ==========================================
    function renderOverview() {
      const data = loadData();
      const totalRevenue = data.orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
      const totalOrders = data.orders.length;
      const totalProducts = data.products.length;
      const lowStockCount = data.products.filter(p => p.stock < 15).length;

      // Update Badges on Sidebar & Top Tabs
      const nProd = document.getElementById('navProdBadge');
      if (nProd) nProd.textContent = totalProducts;
      const tProd = document.getElementById('topProdBadge');
      if (tProd) tProd.textContent = totalProducts;

      const nOrder = document.getElementById('navOrderBadge');
      if (nOrder) nOrder.textContent = totalOrders;
      const tOrder = document.getElementById('topOrderBadge');
      if (tOrder) tOrder.textContent = totalOrders;

      const nCust = document.getElementById('navCustBadge');
      if (nCust) nCust.textContent = data.customers.length;
      const tCust = document.getElementById('topCustBadge');
      if (tCust) tCust.textContent = data.customers.length;

      // Overview Metrics Cards
      const metricsEl = document.getElementById('overviewMetrics');
      if (metricsEl) {
        metricsEl.innerHTML = `
          <div class="metric-card">
            <span class="metric-label">Total Revenue</span>
            <span class="metric-value">${money(totalRevenue)}</span>
            <span class="metric-meta">↑ 18.4% this month</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">Total Orders</span>
            <span class="metric-value">${totalOrders}</span>
            <span class="metric-meta">↑ 100% active Nigerian orders</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">Live Catalog</span>
            <span class="metric-value">${totalProducts} Pieces</span>
            <span class="metric-meta">${lowStockCount ? `<span style="color:var(--warning)">⚠ ${lowStockCount} low stock</span>` : '✓ All in stock'}</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">Client Directory</span>
            <span class="metric-value">${data.customers.length} VIPs</span>
            <span class="metric-meta">★ High retention</span>
          </div>
        `;
      }

      // Overview Orders Table
      const recentOrders = data.orders.slice(0, 5);
      const ordersTableEl = document.getElementById('overviewOrdersTable');
      if (ordersTableEl) {
        ordersTableEl.innerHTML = `
          <table class="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${recentOrders.map(o => `
                <tr>
                  <td><strong>#${o.id}</strong><br><small style="color:var(--steel);">${o.date || 'Recent'}</small></td>
                  <td>${o.customer}<br><small style="color:var(--steel);">${o.city || 'Nigeria'}</small></td>
                  <td>${o.product || `${o.items} items`}</td>
                  <td><strong>${money(o.total)}</strong></td>
                  <td><span class="status-badge status-${(o.status || 'paid').toLowerCase()}">${o.status || 'Paid'}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
      }

      // Low stock list
      const lowStockItems = data.products.filter(p => p.stock < 15);
      const lowStockContainer = document.getElementById('lowStockList');
      if (lowStockContainer) {
        if (lowStockItems.length === 0) {
          lowStockContainer.innerHTML = '<p style="color:var(--steel); font-size:13px;">All inventory levels are healthy (above 15 units).</p>';
        } else {
          lowStockContainer.innerHTML = lowStockItems.map(p => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; background:var(--bg); border-radius:12px; border:1px solid var(--line);">
              <div>
                <strong>${p.name}</strong><br>
                <small style="color:var(--steel);">${p.category}</small>
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                <span class="prod-card-stock stock-low">${p.stock} remaining</span>
                <button class="btn btn-gold btn-sm" onclick="editProduct('${p.id}')">Restock</button>
              </div>
            </div>
          `).join('');
        }
      }

      // Overview Reviews
      const revListEl = document.getElementById('overviewReviewsList');
      if (revListEl) {
        revListEl.innerHTML = data.reviews.map(r => `
          <div style="padding:12px 14px; background:var(--bg); border-radius:12px; border:1px solid var(--line);">
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <strong>${r.customer}</strong>
              <span style="color:var(--gold); letter-spacing:2px;">★★★★★</span>
            </div>
            <p style="font-size:13px; color:var(--steel); margin:0;">"${r.text}"</p>
          </div>
        `).join('');
      }
    }

    // ==========================================
    // RENDER & MANAGE: PRODUCTS (ADD, EDIT, REMOVE)
    // ==========================================
    let currentCategoryFilter = 'all';

    function renderProducts() {
      const data = loadData();
      const grid = document.getElementById('adminProductGrid');
      if (!grid) return;

      // Filter products
      let list = data.products;
      if (currentCategoryFilter !== 'all') {
        const normFilter = currentCategoryFilter.toLowerCase().replace(/[\s_]+/g, '-');
        list = list.filter(p => {
          const normCat = (p.category || '').toLowerCase().replace(/[\s_]+/g, '-');
          return normCat === normFilter;
        });
      }

      // Search query filter
      const searchBox = document.getElementById('globalSearch');
      const searchQuery = searchBox ? searchBox.value.trim().toLowerCase() : '';
      if (searchQuery) {
        list = list.filter(p => 
          (p.name || '').toLowerCase().includes(searchQuery) ||
          (p.category || '').toLowerCase().includes(searchQuery) ||
          (p.description || '').toLowerCase().includes(searchQuery)
        );
      }

      if (list.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; padding: 48px 20px; text-align:center; color:var(--steel);">
            <h3 style="font-family:var(--serif); font-size:26px; margin-bottom:8px;">No jewelry pieces found</h3>
            <p>Try clearing filters or click "+ Add New Piece" to create one.</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = list.map(p => {
        const isLow = p.stock < 15;
        const isOut = p.stock <= 0;
        const stockClass = isOut ? 'stock-out' : isLow ? 'stock-low' : 'stock-ok';
        const stockText = isOut ? 'Out of stock' : isLow ? `${p.stock} left (Low)` : `${p.stock} in stock`;

        return `
          <div class="admin-prod-card" data-id="${p.id}">
            <div class="prod-card-thumb">
              <img src="${p.image || 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=80'}" alt="${p.name}" loading="lazy" />
              <div class="prod-card-badges">
                ${p.new ? '<span class="badge badge-new">New Arrival</span>' : ''}
                ${p.best ? '<span class="badge badge-best">Best Seller</span>' : ''}
                ${isLow ? '<span class="badge badge-low">Low Stock</span>' : ''}
              </div>
            </div>
            <div class="prod-card-body">
              <span class="prod-card-cat">${p.category || 'Jewelry'}</span>
              <h3 class="prod-card-title">${p.name}</h3>
              <div style="font-size:12px; color:var(--steel); display:flex; gap:8px;">
                <span>★ ${p.rating || 4.8}</span>
                <span>·</span>
                <span>Colors: ${p.colors || 'Gold'}</span>
              </div>
              <div class="prod-card-details">
                <span class="prod-card-price">${money(p.price)}</span>
                <span class="prod-card-stock ${stockClass}">${stockText}</span>
              </div>
            </div>
            <div class="prod-card-actions">
              <button class="btn btn-gold btn-sm" onclick="editProduct('${p.id}')">✏️ Edit</button>
              <button class="btn btn-danger btn-sm" onclick="promptDeleteProduct('${p.id}', '${p.name.replace(/'/g, "\\'")}')">🗑️ Remove</button>
            </div>
          </div>
        `;
      }).join('');
    }

    // Category Filter Chips
    const catBar = document.getElementById('categoryFilterBar');
    if (catBar) {
      catBar.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', function() {
          catBar.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
          this.classList.add('active');
          currentCategoryFilter = this.dataset.filter;
          renderProducts();
        });
      });
    }

    // Image Presets Selection
    document.querySelectorAll('.preset-pill').forEach(btn => {
      btn.addEventListener('click', function() {
        const url = this.dataset.img;
        const inp = document.getElementById('pImageUrl');
        if (inp) inp.value = url;
        updateImagePreview(url);
      });
    });

    // Image URL text input live preview
    const imgUrlInp = document.getElementById('pImageUrl');
    if (imgUrlInp) {
      imgUrlInp.addEventListener('input', function() {
        updateImagePreview(this.value.trim());
      });
    }

    // File Upload live preview
    const fileUp = document.getElementById('pFileUpload');
    if (fileUp) {
      fileUp.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = function(evt) {
            const dataUrl = evt.target.result;
            if (imgUrlInp) imgUrlInp.value = dataUrl;
            updateImagePreview(dataUrl);
          };
          reader.readAsDataURL(file);
        }
      });
    }

    function updateImagePreview(src) {
      const previewImg = document.getElementById('imgPreview');
      const emptyText = document.getElementById('imgPreviewEmpty');
      if (!previewImg || !emptyText) return;
      if (src) {
        previewImg.src = src;
        previewImg.style.display = 'block';
        emptyText.style.display = 'none';
      } else {
        previewImg.style.display = 'none';
        emptyText.style.display = 'block';
      }
    }

    // ==========================================
    // PRODUCT CRUD: ADD & UPDATE
    // ==========================================
    const productForm = document.getElementById('productForm');

    if (productForm) {
      productForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const data = loadData();

        const editingId = document.getElementById('editingProductId').value;
        const name = document.getElementById('pName').value.trim();
        const category = document.getElementById('pCategory').value;
        const price = Number(document.getElementById('pPrice').value || 0);
        const stock = Number(document.getElementById('pStock').value || 0);
        const rating = Number(document.getElementById('pRating').value || 4.8);
        const sizes = document.getElementById('pSizes').value.trim() || 'One size';
        const colors = document.getElementById('pColors').value.trim() || 'Gold';
        const isNew = document.getElementById('pIsNew').checked ? 1 : 0;
        const isBest = document.getElementById('pIsBest').checked ? 1 : 0;
        const description = document.getElementById('pDescription').value.trim();
        const image = document.getElementById('pImageUrl').value.trim() || 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=80';

        if (!name || price <= 0) {
          alert('Please provide a valid product name and price.');
          return;
        }

        if (editingId) {
          // UPDATE EXISTING PRODUCT
          const index = data.products.findIndex(p => p.id === editingId);
          if (index !== -1) {
            data.products[index] = {
              ...data.products[index],
              name,
              category,
              price,
              stock,
              rating,
              sizes,
              colors,
              new: isNew,
              best: isBest,
              description,
              image
            };
            saveData(data);
            showToast(`Updated "${name}" successfully`, 'success');
          }
        } else {
          // ADD NEW PRODUCT
          const newProduct = {
            id: 'p' + Date.now(),
            name,
            category,
            price,
            stock,
            rating,
            sizes,
            colors,
            new: isNew,
            best: isBest,
            description,
            image
          };
          data.products.unshift(newProduct);
          saveData(data);
          showToast(`Added "${name}" to live catalog`, 'success');
        }

        resetProductForm();
        renderAll();
      });
    }

    // Reset Form to Create Mode
    function resetProductForm() {
      if (!productForm) return;
      productForm.reset();
      document.getElementById('editingProductId').value = '';
      document.getElementById('pRating').value = '4.8';
      document.getElementById('pSizes').value = 'One size';
      document.getElementById('pColors').value = 'Gold, Rose gold, Silver';
      document.getElementById('pIsNew').checked = true;
      document.getElementById('pIsBest').checked = false;
      document.getElementById('pDescription').value = 'Crafted in 18k gold-plated stainless steel, waterproof and hypoallergenic.';
      document.getElementById('pImageUrl').value = '';
      updateImagePreview('');

      // UI state
      document.getElementById('formModeBadge').textContent = 'Create Mode';
      document.getElementById('formModeBadge').className = 'form-header-badge';
      document.getElementById('formHeading').textContent = 'Add New Product';
      document.getElementById('formSubheading').textContent = 'Fill details below to publish to your storefront.';
      document.getElementById('saveProductBtn').textContent = '+ Add Product';
      document.getElementById('cancelEditBtn').style.display = 'none';
    }

    const resetBtn = document.getElementById('resetFormBtn');
    if (resetBtn) resetBtn.addEventListener('click', resetProductForm);
    const cancelBtn = document.getElementById('cancelEditBtn');
    if (cancelBtn) cancelBtn.addEventListener('click', resetProductForm);

    // Populate Form for Editing
    window.editProduct = function(productId) {
      window.switchTab('products');
      const data = loadData();
      const product = data.products.find(p => p.id === productId);
      if (!product) return;

      document.getElementById('editingProductId').value = product.id;
      document.getElementById('pName').value = product.name;
      document.getElementById('pCategory').value = product.category || 'Necklaces';
      document.getElementById('pPrice').value = product.price;
      document.getElementById('pStock').value = product.stock;
      document.getElementById('pRating').value = product.rating || 4.8;
      document.getElementById('pSizes').value = product.sizes || 'One size';
      document.getElementById('pColors').value = product.colors || 'Gold';
      document.getElementById('pIsNew').checked = !!product.new;
      document.getElementById('pIsBest').checked = !!product.best;
      document.getElementById('pDescription').value = product.description || '';
      document.getElementById('pImageUrl').value = product.image || '';
      updateImagePreview(product.image || '');

      // Switch UI to Edit Mode
      document.getElementById('formModeBadge').textContent = 'Editing Active';
      document.getElementById('formModeBadge').className = 'form-header-badge editing';
      document.getElementById('formHeading').textContent = `Editing: ${product.name}`;
      document.getElementById('formSubheading').textContent = `Product ID #${product.id} – Click Save Changes when done.`;
      document.getElementById('saveProductBtn').textContent = '💾 Save Changes';
      document.getElementById('cancelEditBtn').style.display = 'inline-flex';

      // Scroll smoothly to form
      const formContainer = document.getElementById('productFormContainer');
      if (formContainer) {
        formContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    // ==========================================
    // PRODUCT CRUD: REMOVE / DELETE
    // ==========================================
    let productToDelete = null;
    const deleteModal = document.getElementById('deleteModal');

    window.promptDeleteProduct = function(id, name) {
      productToDelete = id;
      document.getElementById('deleteModalMessage').textContent = `Are you sure you want to remove "${name}" from your catalog? This will delete it from the live storefront immediately.`;
      if (deleteModal) deleteModal.classList.add('open');
    };

    const cancelDel = document.getElementById('cancelDeleteBtn');
    if (cancelDel) {
      cancelDel.addEventListener('click', () => {
        if (deleteModal) deleteModal.classList.remove('open');
        productToDelete = null;
      });
    }

    const confDel = document.getElementById('confirmDeleteBtn');
    if (confDel) {
      confDel.addEventListener('click', () => {
        if (!productToDelete) return;
        const data = loadData();
        const deletedItem = data.products.find(p => p.id === productToDelete);
        data.products = data.products.filter(p => p.id !== productToDelete);
        saveData(data);

        if (deleteModal) deleteModal.classList.remove('open');
        productToDelete = null;
        renderAll();
        showToast(`Removed "${deletedItem ? deletedItem.name : 'Piece'}" from store`, 'info');
      });
    }

    // Quick scroll to form button
    const scrollBtn = document.getElementById('scrollToFormBtn');
    if (scrollBtn) {
      scrollBtn.addEventListener('click', () => {
        resetProductForm();
        const fContainer = document.getElementById('productFormContainer');
        if (fContainer) fContainer.scrollIntoView({ behavior: 'smooth' });
        const pName = document.getElementById('pName');
        if (pName) pName.focus();
      });
    }
    const topAddBtn = document.getElementById('topAddProductBtn');
    if (topAddBtn) {
      topAddBtn.addEventListener('click', () => {
        window.switchTab('products');
        resetProductForm();
        const fContainer = document.getElementById('productFormContainer');
        if (fContainer) fContainer.scrollIntoView({ behavior: 'smooth' });
        const pName = document.getElementById('pName');
        if (pName) pName.focus();
      });
    }

    // ==========================================
    // RENDER: ORDERS TAB
    // ==========================================
    function renderOrders() {
      const data = loadData();
      const table = document.getElementById('fullOrdersTable');
      if (!table) return;

      table.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Delivery Details</th>
              <th>Items &amp; Details</th>
              <th>Total (₦)</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${data.orders.map(o => `
              <tr>
                <td><strong>#${o.id}</strong></td>
                <td><small style="color:var(--steel);">${o.date || 'Recent'}</small></td>
                <td>
                  <strong>${o.customer}</strong><br>
                  <small style="color:var(--steel);">${o.email || '—'}</small>
                </td>
                <td>${o.city || 'Lagos'}, Nigeria</td>
                <td>${o.product || `${o.items} items`}</td>
                <td><strong>${money(o.total)}</strong></td>
                <td>
                  <select onchange="updateOrderStatus('${o.id}', this.value)" style="padding:4px 8px; border-radius:6px; border:1px solid var(--line); font-size:12px; font-weight:700;">
                    <option value="Paid" ${o.status === 'Paid' ? 'selected' : ''}>Paid</option>
                    <option value="Packed" ${o.status === 'Packed' ? 'selected' : ''}>Packed</option>
                    <option value="Shipped" ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                  </select>
                </td>
                <td>
                  <button class="btn btn-ghost btn-sm" onclick="alert('Viewing receipt for order #${o.id} – Total: ${money(o.total)}')">Receipt</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    window.updateOrderStatus = function(orderId, newStatus) {
      const data = loadData();
      const order = data.orders.find(o => o.id === orderId);
      if (order) {
        order.status = newStatus;
        saveData(data);
        showToast(`Order #${orderId} marked as ${newStatus}`, 'success');
      }
    };

    const addSampleBtn = document.getElementById('addSampleOrderBtn');
    if (addSampleBtn) {
      addSampleBtn.addEventListener('click', () => {
        const data = loadData();
        const randomPiece = data.products[Math.floor(Math.random() * data.products.length)] || { name: 'Aurelia Pendant', price: 48500 };
        const newOrder = {
          id: 'N-' + Math.floor(2100 + Math.random() * 7000),
          customer: 'Chioma Eze',
          email: 'chioma@example.com',
          city: 'Victoria Island, Lagos',
          items: 1,
          total: randomPiece.price + 3500,
          status: 'Paid',
          product: randomPiece.name + ' (x1)',
          date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
        };
        data.orders.unshift(newOrder);
        saveData(data);
        renderAll();
        showToast(`Test order #${newOrder.id} generated`, 'success');
      });
    }

    // ==========================================
    // RENDER: CUSTOMERS & ANALYTICS
    // ==========================================
    function renderCustomers() {
      const data = loadData();
      const custTable = document.getElementById('customersTable');
      if (custTable) {
        custTable.innerHTML = `
          <table class="data-table">
            <thead>
              <tr>
                <th>Client ID</th>
                <th>Name</th>
                <th>Tier</th>
                <th>Total Spend</th>
              </tr>
            </thead>
            <tbody>
              ${data.customers.map(c => `
                <tr>
                  <td><strong>${c.id}</strong></td>
                  <td>${c.name}<br><small style="color:var(--steel);">${c.email}</small></td>
                  <td><span class="status-badge status-paid">${c.tier}</span></td>
                  <td><strong>${money(c.totalSpend)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
      }

      const revEl = document.getElementById('customerReviewsList');
      if (revEl) {
        revEl.innerHTML = data.reviews.map(r => `
          <div style="padding:14px; background:var(--bg); border-radius:12px; border:1px solid var(--line);">
            <div style="display:flex; justify-content:space-between;">
              <strong>${r.customer}</strong>
              <span style="color:var(--gold);">★★★★★</span>
            </div>
            <p style="margin-top:6px; font-size:13px; color:var(--steel);">"${r.text}"</p>
          </div>
        `).join('');
      }
    }

    function renderAnalytics() {
      const data = loadData();
      const totalRev = data.orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
      const avgOrder = data.orders.length ? Math.round(totalRev / data.orders.length) : 0;

      const anaEl = document.getElementById('analyticsMetrics');
      if (anaEl) {
        anaEl.innerHTML = `
          <div class="metric-card">
            <span class="metric-label">Gross Sales</span>
            <span class="metric-value">${money(totalRev)}</span>
            <span class="metric-meta">↑ 24% vs last period</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">Average Order Value</span>
            <span class="metric-value">${money(avgOrder)}</span>
            <span class="metric-meta">Consistent high tier</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">Completed Shipments</span>
            <span class="metric-value">${data.orders.filter(o => o.status === 'Shipped' || o.status === 'Delivered').length}</span>
            <span class="metric-meta">Lagos, Abuja, PH</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">Customer Satisfaction</span>
            <span class="metric-value">4.9 / 5.0</span>
            <span class="metric-meta">★ Verified reviews</span>
          </div>
        `;
      }

      // Category breakdown
      const categories = ['Necklaces', 'Earrings', 'Rings', 'Bracelets', 'Anklets', 'Hair Clips'];
      const chartEl = document.getElementById('categoryChart');
      if (chartEl) {
        chartEl.innerHTML = categories.map(cat => {
          const count = data.products.filter(p => (p.category || '').toLowerCase() === cat.toLowerCase()).length;
          const pct = Math.round((count / (data.products.length || 1)) * 100);
          return `
            <div>
              <div style="display:flex; justify-content:space-between; font-size:13px; font-weight:700; margin-bottom:4px;">
                <span>${cat}</span>
                <span>${count} pieces (${pct}%)</span>
              </div>
              <div style="height:10px; background:var(--bg-alt); border-radius:999px; overflow:hidden;">
                <div style="width:${pct}%; height:100%; background:linear-gradient(90deg, var(--gold), #D4AF77); border-radius:999px;"></div>
              </div>
            </div>
          `;
        }).join('');
      }
    }

    function renderMarketing() {
      const data = loadData();
      const coupEl = document.getElementById('couponsList');
      if (coupEl) {
        coupEl.innerHTML = data.coupons.map(c => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; background:var(--bg); border-radius:12px; border:1px solid var(--line);">
            <div>
              <strong>${c.code}</strong><br>
              <small style="color:var(--steel);">${c.discount}% store discount</small>
            </div>
            <button class="btn btn-danger btn-sm" onclick="removeCoupon('${c.code}')">Delete</button>
          </div>
        `).join('');
      }

      const banEl = document.getElementById('bannersList');
      if (banEl) {
        banEl.innerHTML = data.banners.map(b => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 14px; background:var(--bg); border-radius:12px; border:1px solid var(--line);">
            <div>
              <strong>${b.title}</strong><br>
              <small style="color:var(--success);">● Active on storefront</small>
            </div>
            <span class="status-badge status-paid">Active</span>
          </div>
        `).join('');
      }
    }

    window.removeCoupon = function(code) {
      const data = loadData();
      data.coupons = data.coupons.filter(c => c.code !== code);
      saveData(data);
      renderMarketing();
      showToast(`Removed coupon code ${code}`, 'info');
    };

    const coupForm = document.getElementById('newCouponForm');
    if (coupForm) {
      coupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const code = document.getElementById('couponCode').value.trim().toUpperCase();
        const discount = Number(document.getElementById('couponDiscount').value || 10);
        if (!code) return;
        const data = loadData();
        data.coupons.push({ code, discount });
        saveData(data);
        this.reset();
        renderMarketing();
        showToast(`Coupon ${code} created`, 'success');
      });
    }

    // Global Search Bar Handler
    const searchInput = document.getElementById('globalSearch');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        renderProducts();
      });
    }

    // ==========================================
    // INITIALIZATION & REALTIME
    // ==========================================
    function renderAll() {
      renderOverview();
      renderProducts();
      renderOrders();
      renderCustomers();
      renderAnalytics();
      renderMarketing();
    }

    // Supabase Realtime channel subscription if configured
    if (supabase && SUPABASE_CFG.configured) {
      try {
        supabase.channel('nomara-admin-live')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'admin_state' }, (payload) => {
            if (payload && payload.new && payload.new.payload) {
              localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(payload.new.payload));
              renderAll();
              showToast('Cloud database synchronized live', 'success');
            }
          })
          .subscribe();
      } catch (e) {
        console.warn('Realtime notice:', e);
      }
    }

    // Boot
    renderAll();
    hydrateSupabaseState();
    syncTabFromHash();
