(function () {
      'use strict';

      /* ==========================================
         Constants & Utilities (Cents-based math)
         ========================================== */
      const UNITS = ['un', 'pct', 'fardo', 'cx', 'dz', 'kg', 'g', 'L', 'ml'];
      const STEP_UNIT = { un: 1, pct: 1, fardo: 1, cx: 1, dz: 1, L: 1, kg: 0.5, g: 100, ml: 100 };
      const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

      const ICONS = {
        plus: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
        search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
        check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        tag: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
        edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
        trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
        list: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
        chart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
        chevL: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>',
        chevR: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>',
        moon: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
        sun: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
      };

      const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const roundQ = (v) => Math.round((Number(v) || 0) * 1000) / 1000;
      const fmtBRL = (cents) => BRL.format((Number(cents) || 0) / 100);
      const fmtQty = (v, unit) => {
        const n = roundQ(v);
        const s = Number.isInteger(n) ? String(n) : n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
        return unit ? `${s} ${unit}` : s;
      };
      const fmtCentsInput = (cents) => {
        if (cents === null || cents === undefined || cents === '') return '';
        return (Number(cents) / 100).toFixed(2).replace('.', ',');
      };
      const parseCents = (raw) => {
        if (raw === null || raw === undefined) return null;
        const clean = String(raw).trim().replace(/[R$\s]/g, '');
        if (!clean) return null;
        const norm = (clean.includes(',') && clean.includes('.'))
          ? clean.replace(/\./g, '').replace(',', '.')
          : clean.replace(',', '.');
        const num = parseFloat(norm);
        if (!Number.isFinite(num) || num < 0) return null;
        return Math.round(num * 100);
      };
      const normName = (s) => String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

      /* ==========================================
         IndexedDB Layer with Safe Fallback
         ========================================== */
      const DB_NAME = 'lista_db_v1';
      const DB_VER = 1;
      const STORES = ['categories', 'products', 'trips', 'priceHistory'];
      let db = null;
      const mem = { categories: [], products: [], trips: [], priceHistory: [] };

      function openDB() {
        return new Promise((resolve) => {
          if (!('indexedDB' in window)) return resolve(null);
          try {
            const req = indexedDB.open(DB_NAME, DB_VER);
            req.onupgradeneeded = (e) => {
              const d = e.target.result;
              if (!d.objectStoreNames.contains('categories')) {
                d.createObjectStore('categories', { keyPath: 'id' });
              }
              if (!d.objectStoreNames.contains('products')) {
                const ps = d.createObjectStore('products', { keyPath: 'id' });
                ps.createIndex('categoryId', 'categoryId', { unique: false });
              }
              if (!d.objectStoreNames.contains('trips')) {
                const ts = d.createObjectStore('trips', { keyPath: 'id' });
                ts.createIndex('year', 'year', { unique: false });
              }
              if (!d.objectStoreNames.contains('priceHistory')) {
                const hs = d.createObjectStore('priceHistory', { keyPath: 'id' });
                hs.createIndex('year', 'year', { unique: false });
                hs.createIndex('tripId', 'tripId', { unique: false });
                hs.createIndex('productId', 'productId', { unique: false });
              }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(null);
          } catch (_) {
            resolve(null);
          }
        });
      }

      function dbGetAll(store) {
        if (!db) return Promise.resolve(mem[store].slice());
        return new Promise((resolve) => {
          try {
            const tx = db.transaction(store, 'readonly');
            const req = tx.objectStore(store).getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => resolve([]);
          } catch (_) {
            resolve([]);
          }
        });
      }

      function dbPut(store, record) {
        if (!db) {
          const idx = mem[store].findIndex(r => r.id === record.id);
          if (idx >= 0) mem[store][idx] = record; else mem[store].push(record);
          return Promise.resolve();
        }
        return new Promise((resolve) => {
          try {
            const tx = db.transaction(store, 'readwrite');
            tx.objectStore(store).put(record);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
          } catch (_) { resolve(); }
        });
      }

      function dbDelete(store, id) {
        if (!db) {
          mem[store] = mem[store].filter(r => r.id !== id);
          return Promise.resolve();
        }
        return new Promise((resolve) => {
          try {
            const tx = db.transaction(store, 'readwrite');
            tx.objectStore(store).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
          } catch (_) { resolve(); }
        });
      }

      /* ==========================================
         App State
         ========================================== */
      const state = {
        theme: 'light',
        tab: 'list',          // 'list' | 'stock' | 'reports'
        reportTab: 'trips',   // 'trips' | 'products'
        reportYear: new Date().getFullYear(),
        selectedProductKey: '',
        search: '',
        filterCatId: 'all',
        categories: [],
        products: [],
        trips: [],
        priceHistory: [],
        // Wizard state
        wizStep: 1,
        wizEditId: null,
        wizName: '',
        wizCatId: null,
        wizUnit: 'un',
        wizStock: 0,
        wizNeeded: 1,
        // Price sheet state
        priceProdId: null,
        priceMode: 'unit',
        priceMarkOnSave: true,
        // Move category state
        moveFromCatId: null,
        moveToCatId: null,
        // Inline category edit
        editingCatId: null
      };

      /* ==========================================
         Theme & Feedback
         ========================================== */
      function initTheme() {
        try {
          const saved = localStorage.getItem('lista_theme');
          if (saved === 'dark' || saved === 'light') {
            state.theme = saved;
          } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            state.theme = 'dark';
          }
        } catch (_) {}
        applyTheme();
      }

      function applyTheme() {
        document.documentElement.setAttribute('data-theme', state.theme);
        const meta = document.getElementById('meta-theme-color');
        if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#191919' : '#FFFFFF');
        document.getElementById('icon-theme').outerHTML =
          state.theme === 'dark'
            ? ICONS.sun.replace('<svg ', '<svg id="icon-theme" ')
            : ICONS.moon.replace('<svg ', '<svg id="icon-theme" ');
      }

      let toastTimer = null;
      function toast(msg) {
        const el = document.getElementById('toast');
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
      }

      function openSheet(id) {
        const el = document.getElementById(id);
        el.classList.add('open');
        el.setAttribute('aria-hidden', 'false');
      }
      function closeSheet(id) {
        const el = document.getElementById(id);
        el.classList.remove('open');
        el.setAttribute('aria-hidden', 'true');
      }

      /* Tooltip Handler */
      let tipTimer = null;
      function showTooltip(btn) {
        const pop = document.getElementById('tooltip-pop');
        pop.textContent = btn.dataset.tip || '';
        const r = btn.getBoundingClientRect();
        pop.style.left = Math.min(window.innerWidth - 252, Math.max(12, r.left - 80)) + 'px';
        pop.style.top = (r.bottom + 8) + 'px';
        pop.classList.add('show');
        clearTimeout(tipTimer);
        tipTimer = setTimeout(() => pop.classList.remove('show'), 3200);
      }

      document.addEventListener('click', (e) => {
        const tip = e.target.closest('.tip-btn');
        if (tip) {
          e.preventDefault();
          e.stopPropagation();
          showTooltip(tip);
          return;
        }
        document.getElementById('tooltip-pop').classList.remove('show');
        const closer = e.target.closest('[data-close]');
        if (closer) closeSheet(closer.dataset.close);
      });

      /* ==========================================
         Domain Calculations (Integer Cents)
         ========================================== */
      const catById = (id) => state.categories.find(c => c.id === id);
      const missingQty = (p) => Math.max(0, roundQ((p.needed || 0) - (p.stock || 0)));
      const effectiveQty = (p) => (p.currentBuyQty !== null && p.currentBuyQty !== undefined) ? Math.max(0, roundQ(p.currentBuyQty)) : missingQty(p);

      function itemSubtotalCents(p, useLastRef) {
        const qty = effectiveQty(p);
        if (qty <= 0) return 0;
        if (p.currentPriceCents !== null && p.currentPriceCents !== undefined) {
          if (p.currentPriceMode === 'total') return Number(p.currentPriceCents);
          return Math.round(qty * Number(p.currentPriceCents));
        }
        if (useLastRef && p.lastUnitPriceCents) {
          return Math.round(qty * Number(p.lastUnitPriceCents));
        }
        return 0;
      }

      function unitPriceFromCurrent(p) {
        const qty = effectiveQty(p);
        if (p.currentPriceCents === null || p.currentPriceCents === undefined) return p.lastUnitPriceCents || 0;
        if (p.currentPriceMode === 'total') return qty > 0 ? Math.round(p.currentPriceCents / qty) : 0;
        return Number(p.currentPriceCents);
      }

      const shoppingItems = () => state.products.filter(p => missingQty(p) > 0 || p.bought);

      /* ==========================================
         Render Core
         ========================================== */
      function renderHeaderCounts() {
        const shop = shoppingItems();
        const pending = shop.filter(p => !p.bought).length;
        const bought = shop.filter(p => p.bought).length;
        document.getElementById('count-list').textContent = String(pending);
        document.getElementById('count-stock').textContent = String(state.products.length);

        const uncheckBtn = document.getElementById('btn-uncheck-all');
        uncheckBtn.classList.toggle('hidden', !(state.tab === 'list' && bought > 0));

        document.querySelectorAll('.tab-btn').forEach(b => {
          const active = b.dataset.tab === state.tab;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
      }

      function renderBottomBar() {
        const wrap = document.getElementById('bottom-wrap');
        const shop = shoppingItems();
        wrap.classList.toggle('hidden', state.tab !== 'list' || shop.length === 0);
        if (state.tab !== 'list') return;

        const bought = shop.filter(p => p.bought);
        const boughtTotal = bought.reduce((s, p) => s + itemSubtotalCents(p, false), 0);
        const forecastTotal = shop.reduce((s, p) => s + itemSubtotalCents(p, true), 0);

        document.getElementById('cart-count').textContent = `${bought.length}/${shop.length}`;
        document.getElementById('cart-total').textContent = fmtBRL(boughtTotal);
        document.getElementById('cart-forecast').textContent = forecastTotal > boughtTotal ? `• ≈ ${fmtBRL(forecastTotal)}` : '';
        document.getElementById('btn-open-close').disabled = bought.length === 0;
      }

      function render() {
        renderHeaderCounts();
        renderBottomBar();
        const root = document.getElementById('view-root');
        if (state.tab === 'list') renderListTab(root);
        else if (state.tab === 'stock') renderStockTab(root);
        else renderReportsTab(root);
      }

      function renderFilterChips(pool) {
        const usedIds = new Set(pool.map(p => p.categoryId));
        const cats = state.categories.filter(c => usedIds.has(c.id)).sort((a, b) => a.order - b.order);
        if (cats.length <= 1) {
          state.filterCatId = 'all';
          return '';
        }
        if (state.filterCatId !== 'all' && !usedIds.has(state.filterCatId)) state.filterCatId = 'all';
        return `<div class="chips-scroll" id="filter-chips">
          <button class="chip ${state.filterCatId === 'all' ? 'active' : ''}" data-fcat="all">Todas</button>
          ${cats.map(c => `<button class="chip ${state.filterCatId === c.id ? 'active' : ''}" data-fcat="${c.id}">${esc(c.name)}</button>`).join('')}
        </div>`;
      }

      function renderListTab(root) {
        const shop = shoppingItems();
        if (shop.length === 0) {
          root.innerHTML = `<div class="empty">
            <div class="empty-icon">${ICONS.list}</div>
            <h2>${state.products.length === 0 ? 'Sem itens' : 'Tudo em dia'}</h2>
            <button class="btn-primary-sm" id="btn-empty-create">${ICONS.plus} Add</button>
          </div>`;
          return;
        }

        const q = normName(state.search);
        const filtered = shop.filter(p => {
          if (state.filterCatId !== 'all' && p.categoryId !== state.filterCatId) return false;
          if (q && !normName(p.name).includes(q)) return false;
          return true;
        });

        const boughtCount = shop.filter(p => p.bought).length;
        const pct = Math.round((boughtCount / shop.length) * 100);

        const groups = {};
        filtered.forEach(p => {
          const cid = p.categoryId || '__none';
          if (!groups[cid]) groups[cid] = [];
          groups[cid].push(p);
        });

        const orderedCids = Object.keys(groups).sort((a, b) => {
          const ca = catById(a), cb = catById(b);
          return (ca ? ca.order : 999) - (cb ? cb.order : 999);
        });

        const listHtml = filtered.length === 0
          ? `<div class="empty"><h2>Nada encontrado</h2><button class="btn-ghost-sm" id="btn-clear-search">Limpar</button></div>`
          : orderedCids.map(cid => {
              const cat = catById(cid);
              const items = groups[cid].sort((a, b) => (a.bought === b.bought ? a.name.localeCompare(b.name, 'pt-BR') : (a.bought ? 1 : -1)));
              const catSum = items.filter(p => p.bought).reduce((s, p) => s + itemSubtotalCents(p, false), 0);
              return `<section class="group">
                <div class="group-head">
                  <span>${esc(cat ? cat.name : 'Sem categoria')}</span>
                  <span class="num">${catSum > 0 ? fmtBRL(catSum) : items.length}</span>
                </div>
                <div class="card-list">
                  ${items.map(p => {
                    const qty = effectiveQty(p);
                    const hasPrice = p.currentPriceCents !== null && p.currentPriceCents !== undefined;
                    const realSub = itemSubtotalCents(p, false);
                    const refSub = itemSubtotalCents(p, true);
                    const priceText = hasPrice ? fmtBRL(realSub) : (refSub > 0 ? fmtBRL(refSub) : '—');
                    const unitHint = hasPrice
                      ? (p.currentPriceMode === 'total' ? 'total' : `${fmtBRL(p.currentPriceCents)}/${p.unit}`)
                      : (p.lastUnitPriceCents ? `últ. ${fmtBRL(p.lastUnitPriceCents)}` : 'preço');
                    return `<div class="receipt-row ${p.bought ? 'bought' : ''}" data-pid="${p.id}">
                      <button class="check-hit" data-act="toggle" aria-label="Marcar">
                        <span class="check-box">${ICONS.check}</span>
                      </button>
                      <div class="row-main" data-act="price">
                        <div class="row-title">${esc(p.name)}</div>
                        <div class="row-meta num">${fmtQty(qty, p.unit)}</div>
                      </div>
                      <div class="row-right" data-act="price">
                        <div class="row-price ${hasPrice ? '' : 'muted'}">${priceText}</div>
                        <div class="row-unit-hint">${unitHint}</div>
                      </div>
                    </div>`;
                  }).join('')}
                </div>
              </section>`;
            }).join('');

        root.innerHTML = `
          <div class="toolbar">
            <div class="search-box">
              ${ICONS.search}
              <input class="search-input" id="search-input" type="search" placeholder="Buscar" value="${esc(state.search)}" />
            </div>
            <button class="btn-primary-sm" id="btn-new-prod">${ICONS.plus} Novo</button>
          </div>
          ${renderFilterChips(shop)}
          <div class="progress-strip">
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            <span class="progress-num">${pct}%</span>
          </div>
          ${listHtml}
        `;
      }

      function renderStockTab(root) {
        if (state.products.length === 0) {
          root.innerHTML = `
            <div class="toolbar" style="justify-content:flex-end;">
              <button class="btn-ghost-sm" id="btn-open-cats">${ICONS.tag} Categorias</button>
            </div>
            <div class="empty">
              <div class="empty-icon">${ICONS.tag}</div>
              <h2>Estoque vazio</h2>
              <button class="btn-primary-sm" id="btn-empty-create">${ICONS.plus} Add</button>
            </div>`;
          return;
        }

        const q = normName(state.search);
        const filtered = state.products.filter(p => {
          if (state.filterCatId !== 'all' && p.categoryId !== state.filterCatId) return false;
          if (q && !normName(p.name).includes(q)) return false;
          return true;
        });

        const groups = {};
        filtered.forEach(p => {
          const cid = p.categoryId || '__none';
          if (!groups[cid]) groups[cid] = [];
          groups[cid].push(p);
        });
        const orderedCids = Object.keys(groups).sort((a, b) => {
          const ca = catById(a), cb = catById(b);
          return (ca ? ca.order : 999) - (cb ? cb.order : 999);
        });

        const listHtml = filtered.length === 0
          ? `<div class="empty"><h2>Nada encontrado</h2><button class="btn-ghost-sm" id="btn-clear-search">Limpar</button></div>`
          : orderedCids.map(cid => {
              const cat = catById(cid);
              const items = groups[cid].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
              return `<section class="group">
                <div class="group-head">
                  <span>${esc(cat ? cat.name : 'Sem categoria')}</span>
                  <span class="num">${items.length}</span>
                </div>
                <div class="card-list">
                  ${items.map(p => {
                    const miss = missingQty(p);
                    const badge = miss > 0
                      ? `<span class="badge badge-amber">+${fmtQty(miss, p.unit)}</span>`
                      : `<span class="badge badge-green">OK</span>`;
                    return `<div class="stock-row" data-pid="${p.id}" data-act="edit-prod">
                      <div style="min-width:0; flex:1;">
                        <div class="row-title">${esc(p.name)}</div>
                        <div class="row-meta num">${fmtQty(p.stock, p.unit)} / ${fmtQty(p.needed, p.unit)}</div>
                      </div>
                      ${badge}
                    </div>`;
                  }).join('')}
                </div>
              </section>`;
            }).join('');

        root.innerHTML = `
          <div class="toolbar">
            <div class="search-box">
              ${ICONS.search}
              <input class="search-input" id="search-input" type="search" placeholder="Buscar" value="${esc(state.search)}" />
            </div>
            <button class="btn-ghost-sm" id="btn-open-cats" title="Categorias" aria-label="Categorias">${ICONS.tag}</button>
            <button class="btn-primary-sm" id="btn-new-prod">${ICONS.plus} Novo</button>
          </div>
          ${renderFilterChips(state.products)}
          ${listHtml}
        `;
      }

      /* ==========================================
         Reports Tab (SVG Charts, Year / Month / Product)
         ========================================== */
      function buildBarChartSVG(monthlyCents) {
        const W = 340, H = 148, padL = 8, padR = 8, padT = 18, padB = 24;
        const innerW = W - padL - padR;
        const innerH = H - padT - padB;
        const max = Math.max(...monthlyCents, 1);
        const colW = innerW / 12;
        const barW = colW * 0.56;

        const bars = monthlyCents.map((val, i) => {
          const bh = val > 0 ? Math.max(4, Math.round((val / max) * innerH)) : 2;
          const x = padL + i * colW + (colW - barW) / 2;
          const y = padT + innerH - bh;
          const fill = val > 0 ? 'var(--accent)' : 'var(--border)';
          const label = MONTHS[i];
          const valLbl = val > 0 ? `<text x="${x + barW / 2}" y="${y - 4}" text-anchor="middle" font-size="8.5" fill="var(--ink-3)">${Math.round(val / 100)}</text>` : '';
          return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${fill}"/>${valLbl}<text x="${(x + barW / 2).toFixed(1)}" y="${H - 7}" text-anchor="middle" font-size="9" fill="var(--ink-3)">${label}</text>`;
        }).join('');

        return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" aria-label="Gastos mensais">${bars}</svg>`;
      }

      function buildLineChartSVG(monthlyAvgCents) {
        const W = 340, H = 152, padL = 12, padR = 12, padT = 22, padB = 24;
        const innerW = W - padL - padR;
        const innerH = H - padT - padB;
        const vals = monthlyAvgCents.filter(v => v !== null);
        if (vals.length === 0) return '';
        const min = Math.min(...vals);
        const max = Math.max(...vals);
        const span = Math.max(max - min, 1);

        const stepX = innerW / 11;
        const pts = [];
        const dots = [];
        monthlyAvgCents.forEach((v, i) => {
          const x = padL + i * stepX;
          if (v !== null) {
            const norm = max === min ? 0.5 : (v - min) / span;
            const y = padT + innerH - norm * innerH;
            pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
            dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="var(--accent)" stroke="var(--elevated)" stroke-width="1.5"/><text x="${x.toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-size="8.5" fill="var(--ink-2)">${(v / 100).toFixed(2).replace('.', ',')}</text>`);
          }
        });

        const path = pts.length > 1 ? `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` : '';
        const labels = MONTHS.map((m, i) => `<text x="${(padL + i * stepX).toFixed(1)}" y="${H - 7}" text-anchor="middle" font-size="9" fill="var(--ink-3)">${m}</text>`).join('');
        const grid = `<line x1="${padL}" y1="${padT + innerH}" x2="${W - padR}" y2="${padT + innerH}" stroke="var(--border)" stroke-width="1"/>`;
        return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" aria-label="Evolução de preço">${grid}${path}${dots.join('')}${labels}</svg>`;
      }

      function renderReportsTab(root) {
        const yr = state.reportYear;
        const yearTrips = state.trips.filter(t => t.year === yr).sort((a, b) => b.date.localeCompare(a.date));
        const yearHist = state.priceHistory.filter(h => h.year === yr);

        const header = `
          <div class="year-bar">
            <button class="icon-btn" id="btn-yr-prev" aria-label="Anterior">${ICONS.chevL}</button>
            <span class="year-label">${yr}</span>
            <button class="icon-btn" id="btn-yr-next" aria-label="Próximo">${ICONS.chevR}</button>
          </div>
          <div class="sub-tabs" id="report-sub-tabs">
            <button class="sub-tab ${state.reportTab === 'trips' ? 'active' : ''}" data-rtab="trips">Geral</button>
            <button class="sub-tab ${state.reportTab === 'products' ? 'active' : ''}" data-rtab="products">Produtos</button>
          </div>
        `;

        if (state.reportTab === 'trips') {
          if (yearTrips.length === 0) {
            root.innerHTML = header + `<div class="empty"><div class="empty-icon">${ICONS.chart}</div><h2>Sem compras em ${yr}</h2></div>`;
            return;
          }
          const monthly = new Array(12).fill(0);
          yearTrips.forEach(t => { monthly[t.month] += t.totalCents; });
          const totalYear = yearTrips.reduce((s, t) => s + t.totalCents, 0);
          const avgTrip = Math.round(totalYear / yearTrips.length);

          root.innerHTML = header + `
            <div class="kpi-row">
              <div class="kpi-card"><div class="kpi-label">Total</div><div class="kpi-val">${fmtBRL(totalYear)}</div></div>
              <div class="kpi-card"><div class="kpi-label">Média</div><div class="kpi-val">${fmtBRL(avgTrip)}</div></div>
              <div class="kpi-card"><div class="kpi-label">Compras</div><div class="kpi-val">${yearTrips.length}</div></div>
            </div>
            <div class="chart-card">
              <div class="chart-head"><span class="chart-title">Mês a mês</span></div>
              ${buildBarChartSVG(monthly)}
            </div>
            <div class="card-list">
              ${yearTrips.map(t => {
                const dt = new Date(t.date);
                const ds = dt.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
                const ts = dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
                return `<div class="trip-row" data-trip="${t.id}">
                  <div>
                    <div class="row-title">${ds}</div>
                    <div class="row-meta num">${ts} • ${t.itemsCount} ${t.itemsCount === 1 ? 'item' : 'itens'}</div>
                  </div>
                  <strong class="num">${fmtBRL(t.totalCents)}</strong>
                </div>`;
              }).join('')}
            </div>
          `;
        } else {
          // Product options from history snapshots
          const prodMap = new Map();
          yearHist.forEach(h => {
            if (!prodMap.has(h.productId)) {
              prodMap.set(h.productId, { id: h.productId, name: h.productNameSnapshot, unit: h.unit });
            }
          });
          const options = Array.from(prodMap.values()).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

          if (options.length === 0) {
            root.innerHTML = header + `<div class="empty"><div class="empty-icon">${ICONS.chart}</div><h2>Sem histórico em ${yr}</h2></div>`;
            return;
          }

          if (!prodMap.has(state.selectedProductKey)) {
            state.selectedProductKey = options[0].id;
          }
          const selected = prodMap.get(state.selectedProductKey);
          const entries = yearHist
            .filter(h => h.productId === selected.id && h.unitPriceCents > 0)
            .sort((a, b) => b.date.localeCompare(a.date));

          const monthlySums = new Array(12).fill(0);
          const monthlyCounts = new Array(12).fill(0);
          entries.forEach(e => {
            monthlySums[e.month] += e.unitPriceCents;
            monthlyCounts[e.month] += 1;
          });
          const monthlyAvg = monthlySums.map((s, i) => monthlyCounts[i] > 0 ? Math.round(s / monthlyCounts[i]) : null);

          const prices = entries.map(e => e.unitPriceCents);
          const minP = prices.length ? Math.min(...prices) : 0;
          const maxP = prices.length ? Math.max(...prices) : 0;
          const avgP = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0;

          root.innerHTML = header + `
            <select class="select-field" id="report-prod-select" aria-label="Produto">
              ${options.map(o => `<option value="${esc(o.id)}" ${o.id === selected.id ? 'selected' : ''}>${esc(o.name)} (${o.unit})</option>`).join('')}
            </select>
            ${prices.length === 0
              ? `<div class="empty"><h2>Sem preços registrados</h2></div>`
              : `<div class="kpi-row">
                  <div class="kpi-card"><div class="kpi-label">Mín</div><div class="kpi-val">${fmtBRL(minP)}</div></div>
                  <div class="kpi-card"><div class="kpi-label">Méd</div><div class="kpi-val">${fmtBRL(avgP)}</div></div>
                  <div class="kpi-card"><div class="kpi-label">Máx</div><div class="kpi-val">${fmtBRL(maxP)}</div></div>
                </div>
                <div class="chart-card">
                  <div class="chart-head"><span class="chart-title">Preço / ${esc(selected.unit)}</span></div>
                  ${buildLineChartSVG(monthlyAvg)}
                </div>
                <div class="card-list">
                  ${entries.map(e => {
                    const ds = new Date(e.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
                    return `<div class="trip-row" data-trip="${e.tripId}">
                      <div>
                        <div class="row-title">${ds}</div>
                        <div class="row-meta num">${fmtQty(e.qty, e.unit)} • total ${fmtBRL(e.totalCents)}</div>
                      </div>
                      <strong class="num">${fmtBRL(e.unitPriceCents)}/${esc(e.unit)}</strong>
                    </div>`;
                  }).join('')}
                </div>`
            }
          `;
        }
      }

      /* ==========================================
         Product 3-Step Wizard
         ========================================== */
      function openProductWizard(prod) {
        if (prod) {
          state.wizEditId = prod.id;
          state.wizName = prod.name;
          state.wizCatId = prod.categoryId;
          state.wizUnit = prod.unit;
          state.wizStock = prod.stock;
          state.wizNeeded = prod.needed;
          document.getElementById('prod-modal-title').textContent = 'Editar';
          document.getElementById('btn-prod-delete').classList.remove('hidden');
          document.getElementById('btn-prod-delete').classList.remove('armed');
          document.getElementById('btn-prod-delete').textContent = 'Excluir';
        } else {
          state.wizEditId = null;
          state.wizName = '';
          state.wizCatId = state.filterCatId !== 'all' ? state.filterCatId : (state.categories[0] ? state.categories[0].id : null);
          state.wizUnit = 'un';
          state.wizStock = 0;
          state.wizNeeded = 1;
          document.getElementById('prod-modal-title').textContent = 'Novo';
          document.getElementById('btn-prod-delete').classList.add('hidden');
        }
        state.wizStep = 1;
        document.getElementById('prod-name').value = state.wizName;
        document.getElementById('prod-stock').value = state.wizStock;
        document.getElementById('prod-need').value = state.wizNeeded;
        renderWizardStep();
        openSheet('modal-product');
        setTimeout(() => document.getElementById('prod-name').focus(), 180);
      }

      function renderWizardStep() {
        for (let i = 1; i <= 3; i++) {
          document.getElementById(`prod-step-${i}`).classList.toggle('hidden', state.wizStep !== i);
          document.getElementById(`seg-${i}`).classList.toggle('done', i <= state.wizStep);
        }
        if (state.wizStep === 1) {
          const wrap = document.getElementById('prod-cat-chips');
          const sorted = state.categories.slice().sort((a, b) => a.order - b.order);
          wrap.innerHTML = sorted.map(c =>
            `<button type="button" class="pick-chip ${state.wizCatId === c.id ? 'active' : ''}" data-wcat="${c.id}">${esc(c.name)}</button>`
          ).join('') + `<button type="button" class="pick-chip" id="btn-wiz-add-cat">${ICONS.plus} Add</button>`;
        } else if (state.wizStep === 2) {
          document.getElementById('prod-unit-chips').innerHTML = UNITS.map(u =>
            `<button type="button" class="pick-chip ${state.wizUnit === u ? 'active' : ''}" data-wunit="${u}">${u}</button>`
          ).join('');
        } else {
          updateWizardDiff();
        }
      }

      function updateWizardDiff() {
        const s = Math.max(0, roundQ(document.getElementById('prod-stock').value));
        const n = Math.max(0, roundQ(document.getElementById('prod-need').value));
        const diff = Math.max(0, roundQ(n - s));
        document.getElementById('prod-diff-preview').textContent = diff > 0 ? fmtQty(diff, state.wizUnit) : 'OK';
      }

      async function saveWizardProduct() {
        const stock = Math.max(0, roundQ(document.getElementById('prod-stock').value));
        const needed = Math.max(0, roundQ(document.getElementById('prod-need').value));
        if (state.wizEditId) {
          const p = state.products.find(x => x.id === state.wizEditId);
          if (p) {
            p.name = state.wizName;
            p.categoryId = state.wizCatId;
            p.unit = state.wizUnit;
            p.stock = stock;
            p.needed = needed;
            p.currentBuyQty = null;
            await dbPut('products', p);
          }
          toast('Atualizado');
        } else {
          const p = {
            id: uid(),
            name: state.wizName,
            categoryId: state.wizCatId,
            unit: state.wizUnit,
            stock,
            needed,
            currentBuyQty: null,
            currentPriceCents: null,
            currentPriceMode: 'unit',
            bought: false,
            lastUnitPriceCents: null
          };
          state.products.push(p);
          await dbPut('products', p);
          toast('Adicionado');
        }
        closeSheet('modal-product');
        render();
      }

      /* ==========================================
         Categories CRUD
         ========================================== */
      function renderCategoriesModal() {
        const list = document.getElementById('cats-list');
        const sorted = state.categories.slice().sort((a, b) => a.order - b.order);
        if (sorted.length === 0) {
          list.innerHTML = `<div style="padding:18px; text-align:center; color:var(--ink-3); font-size:14px;">Sem categorias</div>`;
          return;
        }
        list.innerHTML = sorted.map(c => {
          const count = state.products.filter(p => p.categoryId === c.id).length;
          if (state.editingCatId === c.id) {
            return `<div class="cat-row" data-cid="${c.id}">
              <input class="input" id="cat-edit-input" style="height:38px; font-size:14px;" value="${esc(c.name)}" />
              <button class="btn-primary-sm" style="height:38px;" data-cact="save">Salvar</button>
            </div>`;
          }
          return `<div class="cat-row" data-cid="${c.id}">
            <span class="cat-name">${esc(c.name)} <span style="color:var(--ink-4); font-size:12px;">(${count})</span></span>
            <div class="cat-actions">
              <button class="icon-btn-sm" data-cact="edit" aria-label="Editar">${ICONS.edit}</button>
              <button class="icon-btn-sm" data-cact="delete" aria-label="Excluir">${ICONS.trash}</button>
            </div>
          </div>`;
        }).join('');
        if (state.editingCatId) {
          const inp = document.getElementById('cat-edit-input');
          if (inp) { inp.focus(); inp.select(); }
        }
      }

      function openMoveModal(fromCat) {
        state.moveFromCatId = fromCat.id;
        const targets = state.categories.filter(c => c.id !== fromCat.id).sort((a, b) => a.order - b.order);
        state.moveToCatId = targets[0] ? targets[0].id : null;
        document.getElementById('cat-move-title').textContent = `Mover (${fromCat.name})`;
        document.getElementById('cat-move-targets').innerHTML = targets.length
          ? targets.map(t => `<button type="button" class="pick-chip ${state.moveToCatId === t.id ? 'active' : ''}" data-mcat="${t.id}">${esc(t.name)}</button>`).join('')
          : `<span style="font-size:13px; color:var(--ink-3);">Crie outra categoria antes de excluir.</span>`;
        document.getElementById('btn-confirm-cat-move').disabled = targets.length === 0;
        openSheet('modal-cat-move');
      }

      /* ==========================================
         Price Sheet (Shelf Flow)
         ========================================== */
      function openPriceSheet(prod, markOnSave) {
        state.priceProdId = prod.id;
        state.priceMode = prod.currentPriceMode || 'unit';
        state.priceMarkOnSave = markOnSave;
        document.getElementById('price-title').textContent = prod.name;
        document.getElementById('price-qty').value = effectiveQty(prod) || 1;
        const initialCents = prod.currentPriceCents !== null && prod.currentPriceCents !== undefined
          ? prod.currentPriceCents
          : prod.lastUnitPriceCents;
        document.getElementById('price-val').value = initialCents ? fmtCentsInput(initialCents) : '';
        document.getElementById('btn-price-skip').classList.toggle('hidden', !markOnSave);
        updatePriceSheetUI();
        openSheet('modal-price');
        setTimeout(() => {
          const v = document.getElementById('price-val');
          v.focus();
          v.select();
        }, 180);
      }

      function updatePriceSheetUI() {
        const p = state.products.find(x => x.id === state.priceProdId);
        if (!p) return;
        document.querySelectorAll('#price-mode-tabs .sub-tab').forEach(b => {
          b.classList.toggle('active', b.dataset.mode === state.priceMode);
        });
        document.getElementById('price-qty-lbl').textContent = `Qtd (${p.unit})`;
        const qty = Math.max(0, roundQ(document.getElementById('price-qty').value));
        const cents = parseCents(document.getElementById('price-val').value) || 0;
        const sub = state.priceMode === 'total' ? cents : Math.round(qty * cents);
        document.getElementById('price-sub-lbl').textContent = state.priceMode === 'total'
          ? `${fmtQty(qty, p.unit)} total`
          : `${fmtQty(qty, p.unit)} × ${fmtBRL(cents)}`;
        document.getElementById('price-sub-val').textContent = fmtBRL(sub);
      }

      async function savePriceSheet(markBought, skipPrice) {
        const p = state.products.find(x => x.id === state.priceProdId);
        if (!p) return;
        const qty = Math.max(0, roundQ(document.getElementById('price-qty').value));
        p.currentBuyQty = qty;
        if (!skipPrice) {
          p.currentPriceMode = state.priceMode;
          p.currentPriceCents = parseCents(document.getElementById('price-val').value);
        }
        if (markBought) p.bought = true;
        await dbPut('products', p);
        closeSheet('modal-price');
        render();
      }

      /* ==========================================
         Close Trip & History
         ========================================== */
      function openCloseTripModal() {
        const bought = shoppingItems().filter(p => p.bought);
        if (!bought.length) return;
        const total = bought.reduce((s, p) => s + itemSubtotalCents(p, false), 0);
        document.getElementById('close-count-lbl').textContent = `${bought.length} ${bought.length === 1 ? 'item' : 'itens'}`;
        document.getElementById('close-total-lbl').textContent = fmtBRL(total);
        document.getElementById('close-items-list').innerHTML = bought.map(p =>
          `<div class="cupom-row">
            <span style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(p.name)} <small style="color:var(--ink-4)">${fmtQty(effectiveQty(p), p.unit)}</small></span>
            <strong class="num">${fmtBRL(itemSubtotalCents(p, false))}</strong>
          </div>`
        ).join('');
        openSheet('modal-close-trip');
      }

      async function confirmCloseTrip() {
        const bought = shoppingItems().filter(p => p.bought);
        if (!bought.length) return;
        const now = new Date();
        const tripId = uid();
        const totalCents = bought.reduce((s, p) => s + itemSubtotalCents(p, false), 0);

        const trip = {
          id: tripId,
          date: now.toISOString(),
          year: now.getFullYear(),
          month: now.getMonth(),
          totalCents,
          itemsCount: bought.length
        };
        state.trips.push(trip);
        await dbPut('trips', trip);

        for (const p of bought) {
          const qty = effectiveQty(p);
          const sub = itemSubtotalCents(p, false);
          const unitCents = unitPriceFromCurrent(p);
          const cat = catById(p.categoryId);

          const entry = {
            id: uid(),
            tripId,
            productId: p.id,
            productNameSnapshot: p.name,
            categoryNameSnapshot: cat ? cat.name : '',
            unit: p.unit,
            qty,
            unitPriceCents: p.currentPriceCents !== null && p.currentPriceCents !== undefined ? unitCents : 0,
            totalCents: sub,
            date: trip.date,
            year: trip.year,
            month: trip.month
          };
          state.priceHistory.push(entry);
          await dbPut('priceHistory', entry);

          if (p.currentPriceCents !== null && p.currentPriceCents !== undefined && unitCents > 0) {
            p.lastUnitPriceCents = unitCents;
          }
          p.stock = roundQ((p.stock || 0) + qty);
          p.currentBuyQty = null;
          p.currentPriceCents = null;
          p.currentPriceMode = 'unit';
          p.bought = false;
          await dbPut('products', p);
        }

        closeSheet('modal-close-trip');
        toast('Feira registrada');
        render();
      }

      function openTripDetail(tripId) {
        const trip = state.trips.find(t => t.id === tripId);
        if (!trip) return;
        const dt = new Date(trip.date);
        document.getElementById('detail-title').textContent = dt.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
        document.getElementById('detail-meta').textContent = `${trip.itemsCount} ${trip.itemsCount === 1 ? 'item' : 'itens'}`;
        document.getElementById('detail-total').textContent = fmtBRL(trip.totalCents);
        const rows = state.priceHistory.filter(h => h.tripId === tripId);
        document.getElementById('detail-items').innerHTML = rows.map(r =>
          `<div class="cupom-row">
            <div style="min-width:0;">
              <div>${esc(r.productNameSnapshot)}</div>
              <div style="font-size:12px; color:var(--ink-4);" class="num">${fmtQty(r.qty, r.unit)} • ${fmtBRL(r.unitPriceCents)}/${esc(r.unit)}</div>
            </div>
            <strong class="num">${fmtBRL(r.totalCents)}</strong>
          </div>`
        ).join('');
        openSheet('modal-trip-detail');
      }

      /* ==========================================
         Event Binding
         ========================================== */
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.tab = btn.dataset.tab;
          state.search = '';
          render();
        });
      });

      document.getElementById('btn-theme').addEventListener('click', () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem('lista_theme', state.theme); } catch (_) {}
        applyTheme();
      });

      // Uncheck all (2-tap confirm)
      let uncheckTimer = null;
      document.getElementById('btn-uncheck-all').addEventListener('click', async () => {
        const btn = document.getElementById('btn-uncheck-all');
        if (!btn.classList.contains('armed')) {
          btn.classList.add('armed');
          toast('Toque novamente');
          clearTimeout(uncheckTimer);
          uncheckTimer = setTimeout(() => btn.classList.remove('armed'), 2500);
          return;
        }
        btn.classList.remove('armed');
        for (const p of state.products) {
          if (p.bought) {
            p.bought = false;
            await dbPut('products', p);
          }
        }
        toast('Desmarcados');
        render();
      });

      document.getElementById('btn-open-close').addEventListener('click', openCloseTripModal);
      document.getElementById('btn-trip-confirm').addEventListener('click', confirmCloseTrip);

      // Delegated events inside #view-root
      const rootEl = document.getElementById('view-root');
      rootEl.addEventListener('input', (e) => {
        if (e.target.id === 'search-input') {
          state.search = e.target.value;
          const caret = e.target.selectionStart;
          render();
          const inp = document.getElementById('search-input');
          if (inp) { inp.focus(); inp.setSelectionRange(caret, caret); }
        }
      });
      rootEl.addEventListener('change', (e) => {
        if (e.target.id === 'report-prod-select') {
          state.selectedProductKey = e.target.value;
          render();
        }
      });
      rootEl.addEventListener('click', async (e) => {
        if (e.target.closest('#btn-empty-create') || e.target.closest('#btn-new-prod')) {
          if (state.categories.length === 0) {
            renderCategoriesModal();
            openSheet('modal-cats');
          } else {
            openProductWizard(null);
          }
          return;
        }
        if (e.target.closest('#btn-open-cats')) {
          state.editingCatId = null;
          renderCategoriesModal();
          openSheet('modal-cats');
          return;
        }
        if (e.target.closest('#btn-clear-search')) {
          state.search = '';
          state.filterCatId = 'all';
          render();
          return;
        }
        const fchip = e.target.closest('[data-fcat]');
        if (fchip) {
          state.filterCatId = fchip.dataset.fcat;
          render();
          return;
        }
        if (e.target.closest('#btn-yr-prev')) { state.reportYear -= 1; render(); return; }
        if (e.target.closest('#btn-yr-next')) { state.reportYear += 1; render(); return; }
        const rtab = e.target.closest('[data-rtab]');
        if (rtab) { state.reportTab = rtab.dataset.rtab; render(); return; }
        const tripRow = e.target.closest('[data-trip]');
        if (tripRow) { openTripDetail(tripRow.dataset.trip); return; }

        const row = e.target.closest('[data-pid]');
        if (!row) return;
        const p = state.products.find(x => x.id === row.dataset.pid);
        if (!p) return;
        const actEl = e.target.closest('[data-act]');
        if (!actEl) return;
        const act = actEl.dataset.act;

        if (act === 'toggle') {
          if (!p.bought && (p.currentPriceCents === null || p.currentPriceCents === undefined)) {
            openPriceSheet(p, true);
          } else {
            p.bought = !p.bought;
            await dbPut('products', p);
            render();
          }
        } else if (act === 'price') {
          openPriceSheet(p, !p.bought);
        } else if (act === 'edit-prod') {
          openProductWizard(p);
        }
      });

      // Wizard Events
      document.getElementById('prod-cat-chips').addEventListener('click', (e) => {
        if (e.target.closest('#btn-wiz-add-cat')) {
          state.editingCatId = null;
          renderCategoriesModal();
          openSheet('modal-cats');
          return;
        }
        const btn = e.target.closest('[data-wcat]');
        if (!btn) return;
        state.wizCatId = btn.dataset.wcat;
        renderWizardStep();
      });
      document.getElementById('prod-unit-chips').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-wunit]');
        if (!btn) return;
        state.wizUnit = btn.dataset.wunit;
        renderWizardStep();
      });
      document.getElementById('btn-step1-next').addEventListener('click', () => {
        const name = document.getElementById('prod-name').value.trim();
        if (!name) { toast('Informe o nome'); document.getElementById('prod-name').focus(); return; }
        if (!state.wizCatId && state.categories.length > 0) state.wizCatId = state.categories[0].id;
        if (!state.wizCatId) { toast('Crie uma categoria'); return; }
        state.wizName = name;
        state.wizStep = 2;
        renderWizardStep();
      });
      document.getElementById('btn-step2-back').addEventListener('click', () => { state.wizStep = 1; renderWizardStep(); });
      document.getElementById('btn-step2-next').addEventListener('click', () => { state.wizStep = 3; renderWizardStep(); });
      document.getElementById('btn-step3-back').addEventListener('click', () => { state.wizStep = 2; renderWizardStep(); });
      document.getElementById('btn-prod-save').addEventListener('click', saveWizardProduct);

      document.getElementById('stock-dec').addEventListener('click', () => {
        const step = STEP_UNIT[state.wizUnit] || 1;
        const inp = document.getElementById('prod-stock');
        inp.value = Math.max(0, roundQ((Number(inp.value) || 0) - step));
        updateWizardDiff();
      });
      document.getElementById('stock-inc').addEventListener('click', () => {
        const step = STEP_UNIT[state.wizUnit] || 1;
        const inp = document.getElementById('prod-stock');
        inp.value = roundQ((Number(inp.value) || 0) + step);
        updateWizardDiff();
      });
      document.getElementById('need-dec').addEventListener('click', () => {
        const step = STEP_UNIT[state.wizUnit] || 1;
        const inp = document.getElementById('prod-need');
        inp.value = Math.max(0, roundQ((Number(inp.value) || 0) - step));
        updateWizardDiff();
      });
      document.getElementById('need-inc').addEventListener('click', () => {
        const step = STEP_UNIT[state.wizUnit] || 1;
        const inp = document.getElementById('prod-need');
        inp.value = roundQ((Number(inp.value) || 0) + step);
        updateWizardDiff();
      });
      document.getElementById('prod-stock').addEventListener('input', updateWizardDiff);
      document.getElementById('prod-need').addEventListener('input', updateWizardDiff);

      // Delete product (2-tap confirm)
      document.getElementById('btn-prod-delete').addEventListener('click', async () => {
        const btn = document.getElementById('btn-prod-delete');
        if (!btn.classList.contains('armed')) {
          btn.classList.add('armed');
          btn.textContent = 'Confirmar';
          return;
        }
        const id = state.wizEditId;
        state.products = state.products.filter(x => x.id !== id);
        await dbDelete('products', id);
        closeSheet('modal-product');
        toast('Excluído');
        render();
      });

      // Categories CRUD Events
      document.getElementById('form-cat-add').addEventListener('submit', async (e) => {
        e.preventDefault();
        const inp = document.getElementById('cat-new-name');
        const name = inp.value.trim();
        if (!name) return;
        const dup = state.categories.some(c => normName(c.name) === normName(name));
        if (dup) { toast('Já existe'); return; }
        const cat = { id: uid(), name, order: state.categories.length };
        state.categories.push(cat);
        await dbPut('categories', cat);
        inp.value = '';
        if (document.getElementById('modal-product').classList.contains('open')) {
          state.wizCatId = cat.id;
          renderWizardStep();
        }
        renderCategoriesModal();
        render();
      });

      document.getElementById('cats-list').addEventListener('click', async (e) => {
        const row = e.target.closest('[data-cid]');
        if (!row) return;
        const cat = catById(row.dataset.cid);
        if (!cat) return;
        const actEl = e.target.closest('[data-cact]');
        if (!actEl) return;
        const act = actEl.dataset.cact;

        if (act === 'edit') {
          state.editingCatId = cat.id;
          renderCategoriesModal();
        } else if (act === 'save') {
          const val = document.getElementById('cat-edit-input').value.trim();
          if (!val) return;
          const dup = state.categories.some(c => c.id !== cat.id && normName(c.name) === normName(val));
          if (dup) { toast('Já existe'); return; }
          cat.name = val;
          await dbPut('categories', cat);
          state.editingCatId = null;
          renderCategoriesModal();
          render();
        } else if (act === 'delete') {
          const linked = state.products.filter(p => p.categoryId === cat.id);
          if (linked.length > 0) {
            openMoveModal(cat);
            return;
          }
          state.categories = state.categories.filter(c => c.id !== cat.id);
          await dbDelete('categories', cat.id);
          if (state.wizCatId === cat.id) state.wizCatId = state.categories[0] ? state.categories[0].id : null;
          renderCategoriesModal();
          render();
          toast('Excluída');
        }
      });

      document.getElementById('cat-move-targets').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mcat]');
        if (!btn) return;
        state.moveToCatId = btn.dataset.mcat;
        document.querySelectorAll('#cat-move-targets .pick-chip').forEach(b => {
          b.classList.toggle('active', b.dataset.mcat === state.moveToCatId);
        });
      });

      document.getElementById('btn-confirm-cat-move').addEventListener('click', async () => {
        if (!state.moveFromCatId || !state.moveToCatId) return;
        for (const p of state.products) {
          if (p.categoryId === state.moveFromCatId) {
            p.categoryId = state.moveToCatId;
            await dbPut('products', p);
          }
        }
        state.categories = state.categories.filter(c => c.id !== state.moveFromCatId);
        await dbDelete('categories', state.moveFromCatId);
        closeSheet('modal-cat-move');
        renderCategoriesModal();
        render();
        toast('Excluída');
      });

      // Price Sheet Events
      document.getElementById('price-mode-tabs').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mode]');
        if (!btn) return;
        state.priceMode = btn.dataset.mode;
        updatePriceSheetUI();
      });
      document.getElementById('pqty-dec').addEventListener('click', () => {
        const p = state.products.find(x => x.id === state.priceProdId);
        const step = p ? (STEP_UNIT[p.unit] || 1) : 1;
        const inp = document.getElementById('price-qty');
        inp.value = Math.max(0, roundQ((Number(inp.value) || 0) - step));
        updatePriceSheetUI();
      });
      document.getElementById('pqty-inc').addEventListener('click', () => {
        const p = state.products.find(x => x.id === state.priceProdId);
        const step = p ? (STEP_UNIT[p.unit] || 1) : 1;
        const inp = document.getElementById('price-qty');
        inp.value = roundQ((Number(inp.value) || 0) + step);
        updatePriceSheetUI();
      });
      document.getElementById('price-qty').addEventListener('input', updatePriceSheetUI);
      document.getElementById('price-val').addEventListener('input', updatePriceSheetUI);
      document.getElementById('btn-price-skip').addEventListener('click', () => savePriceSheet(true, true));
      document.getElementById('btn-price-confirm').addEventListener('click', () => savePriceSheet(state.priceMarkOnSave || true, false));

      // Backdrop close
      document.querySelectorAll('.backdrop').forEach(bd => {
        bd.addEventListener('click', (e) => {
          if (e.target === bd) closeSheet(bd.id);
        });
      });

      /* ==========================================
         Boot
         ========================================== */
      async function boot() {
        initTheme();
        try {
          if (navigator.storage && navigator.storage.persist) {
            navigator.storage.persist().catch(() => {});
          }
        } catch (_) {}
        db = await openDB();
        const [cats, prods, trips, hist] = await Promise.all([
          dbGetAll('categories'),
          dbGetAll('products'),
          dbGetAll('trips'),
          dbGetAll('priceHistory')
        ]);
        state.categories = cats;
        state.products = prods;
        state.trips = trips;
        state.priceHistory = hist;
        render();
      }

      boot();

      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('./sw.js').catch(() => {});
        });
      }
    })();
