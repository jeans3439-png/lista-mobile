(function () {
  const api = window.CompraClaraAPI;
  const db = window.CompraClaraDB;
  const priceAI = window.CompraClaraPriceAI;
  const cloudSync = window.CompraClaraCloudSync;
  const screen = document.getElementById("screen");
  const insights = document.getElementById("desktopInsights");
  const sheet = document.getElementById("sheet");
  const sheetContent = document.getElementById("sheetContent");
  const toast = document.getElementById("toast");
  const syncLabel = document.getElementById("syncLabel");
  const THEME_KEY = "compra-clara-theme";

  const ui = {
    view: "home",
    activeListId: null,
    toastTimer: null,
    theme: "light"
  };

  const icons = {
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v14"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>',
    barcode: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7v10M8 7v10M12 7v10M17 7v10M20 7v10"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 17h8M8 13h8"/></svg>',
    image: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4z"/><path d="m4 16 4-4 4 4 3-3 5 5"/><path d="M14 9h.01"/></svg>',
    whats: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21a9 9 0 0 0 7.6-13.8A9 9 0 0 0 5.3 18.4L4 22l3.8-1.2A9 9 0 0 0 12 21Z"/><path d="M9 8c.3 4 3 6.2 7 7"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 19H8a5 5 0 1 1 .8-9.9A7 7 0 0 1 22 12.5 4.5 4.5 0 0 1 17.5 19Z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v15H4z"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10h12v10H6z"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><path d="M11 18h2"/></svg>',
    tablet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M11 18h2"/></svg>',
    monitor: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18v12H3z"/><path d="M8 20h8M12 16v4"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 1.8 5.3L19 10l-5.2 1.7L12 17l-1.8-5.3L5 10l5.2-1.7Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.4-4.8L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.4 4.8L20 16"/><path d="M20 20v-4h-4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6.8 6.8 0 0 0 8.8 8.8A8 8 0 1 1 12 3Z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
  };

  function icon(name) {
    return icons[name] || "";
  }

  function escapeHTML(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function money(value) {
    return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function dateShort(value) {
    return new Date(value).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  }

  function numberFrom(value) {
    const normalized = String(value || "0").replace(",", ".");
    return Number(normalized) || 0;
  }

  function getCategory(id) {
    return db.categories.find((category) => category.id === id) || db.categories.at(-1);
  }

  function preferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    ui.theme = theme === "dark" ? "dark" : "light";
    document.body.dataset.theme = ui.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", ui.theme === "dark" ? "#151f1b" : "#2f8c6b");
    const button = document.querySelector('[data-action="toggle-theme"]');
    if (button) {
      button.setAttribute("aria-label", ui.theme === "dark" ? "Ativar tela clara" : "Ativar tela escura");
      button.innerHTML = icon(ui.theme === "dark" ? "sun" : "moon");
    }
  }

  function toggleTheme() {
    const next = ui.theme === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
    showToast(next === "dark" ? "Tela escura ativada." : "Tela clara ativada.");
  }

  function activeList(state) {
    if (!state.lists.length) return null;
    const found = state.lists.find((list) => list.id === ui.activeListId);
    return found || state.lists[0];
  }

  function allListTotals(state) {
    return state.lists.reduce(
      (acc, list) => {
        const totals = api.listTotals(list);
        acc.estimated += totals.estimated;
        acc.pending += totals.pending;
        acc.bought += totals.bought;
        acc.items += list.items.length;
        return acc;
      },
      { estimated: 0, pending: 0, bought: 0, items: 0 }
    );
  }

  function categoryOptions(selected = "auto") {
    const options = ['<option value="auto">Automática</option>'];
    db.categories.forEach((category) => {
      const isSelected = category.id === selected ? "selected" : "";
      options.push(`<option value="${category.id}" ${isSelected}>${escapeHTML(category.name)}</option>`);
    });
    return options.join("");
  }

  function unitOptions(selected = "un") {
    return ["un", "kg", "g", "L", "ml", "cx", "pct"]
      .map((unit) => `<option value="${unit}" ${unit === selected ? "selected" : ""}>${unit}</option>`)
      .join("");
  }

  function listOptions(state, selectedId) {
    return state.lists
      .map((list) => `<option value="${list.id}" ${list.id === selectedId ? "selected" : ""}>${escapeHTML(list.title)}</option>`)
      .join("");
  }

  function render() {
    const state = api.getState();
    if (!state.lists.some((list) => list.id === ui.activeListId)) {
      ui.activeListId = state.lists[0] ? state.lists[0].id : null;
    }

    const cloudStatus = cloudSync ? cloudSync.getStatus() : null;
    syncLabel.textContent = cloudStatus ? cloudStatus.message : state.meta.cloudBackup ? "Nuvem ativa" : "Backup local";

    document.querySelectorAll("[data-tab]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.tab === ui.view);
    });

    const views = {
      home: renderHome,
      list: renderList,
      market: renderMarket,
      history: renderHistory,
      premium: renderPremium,
      admin: renderAdmin
    };

    screen.innerHTML = (views[ui.view] || renderHome)(state);
    renderDesktopInsights(state);
  }

  function renderHome(state) {
    const totals = allListTotals(state);
    const suggestions = api.mostPurchased(state);
    const lists = state.lists.map((list) => renderListCard(list)).join("");

    return `
      <section class="section">
        <div class="summary-band">
          <div class="summary-top">
            <div>
              <p>Olá, ${escapeHTML(state.currentUser.name)}</p>
              <h1>Suas compras sob controle.</h1>
            </div>
            <div class="quick-total">
              <span>A comprar</span>
              <strong>${money(totals.pending)}</strong>
            </div>
          </div>
          <div class="metric-grid">
            <div class="metric"><span>Listas</span><strong>${state.lists.length}</strong></div>
            <div class="metric"><span>Itens</span><strong>${totals.items}</strong></div>
            <div class="metric"><span>Comprado</span><strong>${money(totals.bought)}</strong></div>
          </div>
          <div class="chip-row">
            <button class="primary-button" type="button" data-action="open-new-list">${icon("plus")} Nova lista</button>
            <button class="secondary-button" type="button" data-action="open-family-cloud">${icon("share")} Família</button>
            <button class="secondary-button" type="button" data-action="enable-notifications">${icon("bell")} Lembrete</button>
          </div>
        </div>

        <div class="section-header">
          <div>
            <p class="section-kicker">Sugestões</p>
            <h2 class="section-title">Mais comprados</h2>
          </div>
        </div>
        <div class="chip-row">
          ${suggestions.map((item) => renderSuggestionChip(item)).join("")}
        </div>

        <div class="section-header">
          <div>
            <p class="section-kicker">Listas</p>
            <h2 class="section-title">Compras criadas</h2>
          </div>
        </div>
        <div class="card-list">${lists || renderEmpty("Nenhuma lista criada", "Crie uma lista para começar.")}</div>
      </section>
    `;
  }

  function renderListCard(list) {
    const totals = api.listTotals(list);
    const boughtCount = list.items.filter((item) => item.bought).length;
    const progress = list.items.length ? Math.round((boughtCount / list.items.length) * 100) : 0;
    const shared = list.cloudShared
      ? "Compartilhada em tempo real"
      : list.sharedWith.length ? `${list.sharedWith.length} convidado` : "Individual";

    return `
      <article class="list-card" role="button" tabindex="0" data-action="open-list" data-list-id="${list.id}">
        <div class="list-card-title">
          <div>
            <h3>${escapeHTML(list.title)}</h3>
            <p>${list.items.length} itens, ${shared}, atualizada em ${dateShort(list.updatedAt)}</p>
          </div>
          <strong>${money(totals.pending)}</strong>
        </div>
        <div class="progress-track" aria-label="${progress}% comprado">
          <div class="progress-fill" style="width: ${progress}%"></div>
        </div>
        <div class="chip-row">
          <span class="status-pill">${progress}% comprado</span>
          ${list.recurring !== "none" ? '<span class="chip is-soft">' + icon("calendar") + "<span>Recorrente</span></span>" : ""}
        </div>
      </article>
    `;
  }

  function renderSuggestionChip(item) {
    const category = getCategory(item.categoryId);
    return `
      <button class="chip" type="button" data-action="use-suggestion"
        data-name="${escapeHTML(item.name)}" data-unit="${escapeHTML(item.unit)}"
        data-price="${item.price}" data-category="${item.categoryId}">
        <span class="category-dot" style="background:${category.color}"></span>
        <span>${escapeHTML(item.name)}</span>
      </button>
    `;
  }

  function renderList(state) {
    const list = activeList(state);
    if (!list) {
      return `
        <section class="section">
          ${renderEmpty("Sem listas", "Crie sua primeira lista para adicionar produtos.")}
          <button class="primary-button" type="button" data-action="open-new-list">${icon("plus")} Nova lista</button>
        </section>
      `;
    }

    const totals = api.listTotals(list);
    const suggestions = api.mostPurchased(state);

    return `
      <section class="section">
        <div class="list-toolbar">
          <select class="select-list" id="listSelect" aria-label="Lista ativa">
            ${listOptions(state, list.id)}
          </select>
          <button class="secondary-button" type="button" data-action="open-new-list">${icon("plus")} Nova</button>
        </div>

        <div class="total-strip">
          <div class="metric"><span>Estimado</span><strong>${money(totals.estimated)}</strong></div>
          <div class="metric"><span>A comprar</span><strong>${money(totals.pending)}</strong></div>
          <div class="metric"><span>Comprado</span><strong>${money(totals.bought)}</strong></div>
        </div>

        ${renderSmartEstimate(list)}

        <div class="chip-row">
          <button class="secondary-button" type="button" data-action="edit-list">${icon("edit")} Editar</button>
          <button class="secondary-button" type="button" data-action="share-list">${icon("share")} Compartilhar</button>
          <button class="ghost-button" type="button" data-action="complete-list">${icon("check")} Finalizar</button>
          <button class="ghost-button danger-ghost" type="button" data-action="delete-list">${icon("trash")} Excluir</button>
        </div>

        <form id="itemForm" class="add-panel">
          <div class="field">
            <label for="itemName">Produto</label>
            <input id="itemName" name="name" placeholder="Ex.: arroz, leite, banana" autocomplete="off" required>
            <span id="detectedCategory" class="sr-only" aria-live="polite"></span>
          </div>
          <div class="form-row">
            <div class="field">
              <label for="itemQuantity">Quantidade</label>
              <input id="itemQuantity" name="quantity" inputmode="decimal" value="1" required>
            </div>
            <div class="field">
              <label for="itemUnit">Unidade</label>
              <select id="itemUnit" name="unit">
                ${unitOptions()}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="field">
              <label for="itemPrice">Preço estimado</label>
              <input id="itemPrice" name="price" inputmode="decimal" placeholder="0,00">
            </div>
            <div class="field">
              <label for="itemCategory">Categoria</label>
              <select id="itemCategory" name="categoryId">${categoryOptions()}</select>
            </div>
          </div>
          <div class="form-actions">
            <button class="primary-button" type="submit">${icon("plus")} Adicionar</button>
            <button class="icon-button" type="button" data-action="start-voice" aria-label="Adicionar por voz">${icon("mic")}</button>
          </div>
        </form>

        <div class="section-header">
          <div>
            <p class="section-kicker">Sugestões inteligentes</p>
            <h2 class="section-title">Toque para repetir</h2>
          </div>
        </div>
        <div class="chip-row">${suggestions.map((item) => renderSuggestionChip(item)).join("")}</div>

        ${renderItemGroups(list.items)}
      </section>
    `;
  }

  function renderSmartEstimate(list) {
    if (!priceAI || !list.items.length) return "";
    const estimate = priceAI.estimateList(list);
    const confidence = Math.round(estimate.confidence * 100);
    const matchLabel = `${estimate.directMatches}/${estimate.totalItems} itens por busca web`;
    const fallbackLabel = estimate.notSearched
      ? "Busca online ainda não executada"
      : estimate.unavailable === estimate.totalItems
        ? "Busca online indisponível"
        : `${estimate.compatibleMatches}/${estimate.totalItems} compatíveis`;

    return `
      <div class="ai-card">
        <div class="ai-card-top">
          <div>
            <span class="status-pill">${icon("spark")} IA por palavras-chave</span>
            <h3>Estimativa em mercados confiáveis</h3>
            <p>Busca no Confiança e no Pão de Açúcar por produto, unidade e categoria.</p>
          </div>
          <strong>${money(estimate.estimated)}</strong>
        </div>
        <div class="estimate-range">
          <span>${money(estimate.low)}</span>
          <div class="confidence-track" aria-label="Confiança ${confidence}%">
            <div style="width:${confidence}%"></div>
          </div>
          <span>${money(estimate.high)}</span>
        </div>
        <div class="ai-card-footer">
          <span>${matchLabel} · ${fallbackLabel} · confiança ${confidence}%</span>
          <div class="chip-row">
            <button class="chip" type="button" data-action="open-ai-price">${icon("spark")} <span>Detalhes</span></button>
            <button class="chip" type="button" data-action="refresh-market-prices">${icon("refresh")} <span>Buscar online</span></button>
          </div>
        </div>
      </div>
    `;
  }

  function renderItemGroups(items, options = {}) {
    const visibleItems = options.pendingOnly ? items.filter((item) => !item.bought) : items;
    if (!visibleItems.length) {
      return renderEmpty(options.pendingOnly ? "Tudo comprado" : "Lista vazia", options.pendingOnly ? "Os itens pendentes aparecerão aqui." : "Adicione produtos manualmente, por voz ou por sugestão.");
    }

    return db.categories
      .map((category) => {
        const grouped = visibleItems.filter((item) => item.categoryId === category.id);
        if (!grouped.length) return "";
        const subtotal = grouped.reduce((total, item) => total + api.itemSubtotal(item), 0);
        return `
          <div class="item-group">
            <div class="item-group-header">
              <strong><span class="category-dot" style="background:${category.color}"></span>${escapeHTML(category.name)}</strong>
              <span>${money(subtotal)}</span>
            </div>
            ${grouped.map((item) => renderItemCard(item, options.compact)).join("")}
          </div>
        `;
      })
      .join("");
  }

  function renderItemCard(item, compact = false) {
    const subtotal = api.itemSubtotal(item);
    const category = getCategory(item.categoryId);
    return `
      <article class="item-card ${item.bought ? "is-bought" : ""}">
        <button class="item-check" type="button" data-action="toggle-item" data-item-id="${item.id}" aria-label="Marcar ${escapeHTML(item.name)}">
          ${item.bought ? icon("check") : ""}
        </button>
        <div class="item-main">
          <strong>${escapeHTML(item.name)}</strong>
          <span>${item.quantity} ${escapeHTML(item.unit)} · ${money(item.price)} · ${escapeHTML(category.name)}</span>
        </div>
        <div class="item-price">
          <strong>${money(subtotal)}</strong>
          <span>subtotal</span>
          ${compact ? "" : `
            <div class="item-actions">
              <button class="mini-button" type="button" data-action="edit-item" data-item-id="${item.id}" aria-label="Editar ${escapeHTML(item.name)}">${icon("edit")}</button>
              <button class="mini-button" type="button" data-action="remove-item" data-item-id="${item.id}" aria-label="Excluir ${escapeHTML(item.name)}">${icon("trash")}</button>
            </div>
          `}
        </div>
      </article>
    `;
  }

  function renderMarket(state) {
    const list = activeList(state);
    if (!list) return renderHome(state);

    const pending = list.items.filter((item) => !item.bought);
    const totals = api.listTotals(list);

    return `
      <section class="market-focus">
        <div class="market-toolbar">
          <select class="select-list" id="listSelect" aria-label="Lista ativa">
            ${listOptions(state, list.id)}
          </select>
          <span class="status-pill">Tempo real</span>
        </div>
        <div class="summary-band">
          <div class="summary-top">
            <div>
              <p>Modo supermercado</p>
              <h1>${escapeHTML(list.title)}</h1>
            </div>
            <div class="quick-total">
              <span>Pendente</span>
              <strong>${money(totals.pending)}</strong>
            </div>
          </div>
        </div>
        ${renderItemGroups(pending, { compact: true, pendingOnly: false })}
      </section>
    `;
  }

  function renderHistory(state) {
    const list = activeList(state);
    const comparisons = list ? list.items.slice(0, 5).map((item) => {
      const comparison = api.compareItemPrice(state, item.name, item.price);
      return { item, comparison };
    }) : [];

    return `
      <section class="section">
        <div class="section-header">
          <div>
            <p class="section-kicker">Histórico</p>
            <h2 class="section-title">Compras anteriores</h2>
          </div>
        </div>

        <div class="plain-card">
          <h3>Comparação de preços</h3>
          <p>${list ? escapeHTML(list.title) : "Lista ativa"}</p>
          <div class="card-list" style="margin-top:12px">
            ${comparisons.map(({ item, comparison }) => renderComparison(item, comparison)).join("") || "<p>Adicione itens para comparar.</p>"}
          </div>
        </div>

        <div class="card-list">
          ${state.history.map((purchase) => `
            <article class="history-card">
              <div class="list-card-title">
                <div>
                  <h3>${escapeHTML(purchase.listTitle)}</h3>
                  <p>${dateShort(purchase.date)} · ${purchase.items.length} itens</p>
                </div>
                <strong>${money(purchase.total)}</strong>
              </div>
              <div class="history-grid">
                ${purchase.items.slice(0, 4).map((item) => `<span class="chip is-soft"><span>${escapeHTML(item.name)}</span></span>`).join("")}
              </div>
            </article>
          `).join("")}
        </div>
      </section>
    `;
  }

  function renderComparison(item, comparison) {
    const trendClass = comparison.status === "up" ? "trend-up" : comparison.status === "down" ? "trend-down" : "";
    const difference = comparison.status === "new" ? "" : `${comparison.difference > 0 ? "+" : ""}${money(comparison.difference)}`;
    return `
      <div class="comparison">
        <div>
          <strong>${escapeHTML(item.name)}</strong>
          <span>${comparison.label}</span>
        </div>
        <strong class="${trendClass}">${difference || "Novo"}</strong>
      </div>
    `;
  }

  function renderPremium(state) {
    const list = activeList(state);
    const spend = api.monthlySpend(state);
    const budget = Number(state.currentUser.monthlyBudget || 0);
    const percent = budget ? Math.min(100, Math.round((spend / budget) * 100)) : 0;
    const categoryTotals = api.categoryTotals(state);
    const maxCategory = Math.max(...Object.values(categoryTotals), 1);
    const savings = buildSavings(state);

    return `
      <section class="section">
        <div class="premium-hero">
          <div>
            <p>Compra Clara Premium</p>
            <h2>Economia, recorrência e relatórios.</h2>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${percent}%"></div>
          </div>
          <div class="metric-grid">
            <div class="metric"><span>Gasto mensal</span><strong>${money(spend)}</strong></div>
            <div class="metric"><span>Orçamento</span><strong>${money(budget)}</strong></div>
            <div class="metric"><span>Uso</span><strong>${percent}%</strong></div>
          </div>
        </div>

        <form id="budgetForm" class="plain-card form-grid">
          <h3>Controle mensal</h3>
          <div class="field">
            <label for="monthlyBudget">Orçamento do mês</label>
            <input id="monthlyBudget" name="monthlyBudget" inputmode="decimal" value="${budget}">
          </div>
          <button class="primary-button" type="submit">${icon("check")} Atualizar</button>
        </form>

        <div class="plain-card">
          <h3>Relatório por categoria</h3>
          <div class="bar-list" style="margin-top:12px">
            ${db.categories.map((category) => {
              const total = categoryTotals[category.id] || 0;
              const width = Math.round((total / maxCategory) * 100);
              return `
                <div class="bar-row">
                  <span>${escapeHTML(category.name)}</span>
                  <div class="bar-track"><div class="bar-fill" style="width:${width}%;background:${category.color}"></div></div>
                  <strong>${money(total)}</strong>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="premium-row">
          <h3>Lista recorrente</h3>
          <p>${list ? escapeHTML(list.title) : "Selecione uma lista"}</p>
          <div class="chip-row" style="margin-top:12px">
            <button class="chip" type="button" data-action="set-recurring" data-recurring="weekly">${icon("calendar")} <span>Semanal</span></button>
            <button class="chip" type="button" data-action="set-recurring" data-recurring="monthly">${icon("calendar")} <span>Mensal</span></button>
            <button class="chip" type="button" data-action="set-recurring" data-recurring="none"><span>Sem recorrência</span></button>
          </div>
        </div>

        <div class="premium-row">
          <h3>Recursos extras</h3>
          <p>${escapeHTML(savings)}</p>
          <div class="chip-row" style="margin-top:12px">
            <button class="secondary-button" type="button" data-action="scan-barcode">${icon("barcode")} Código</button>
            <button class="secondary-button" type="button" data-action="export-pdf">${icon("pdf")} PDF</button>
            <button class="secondary-button" type="button" data-action="export-image">${icon("image")} Imagem</button>
            <button class="secondary-button" type="button" data-action="share-whatsapp">${icon("whats")} WhatsApp</button>
          </div>
        </div>
      </section>
    `;
  }

  function buildSavings(state) {
    const list = activeList(state);
    if (!list || !list.items.length) return "Adicione produtos para receber sugestões de economia.";

    if (priceAI) {
      const estimate = priceAI.estimateSavingsAgainstUserPrice(list);
      if (Math.abs(estimate.difference) >= 10) {
        return `${estimate.label} Diferença aproximada: ${money(Math.abs(estimate.difference))}.`;
      }
    }

    const best = list.items
      .map((item) => ({ item, comparison: api.compareItemPrice(state, item.name, item.price) }))
      .sort((a, b) => b.comparison.difference - a.comparison.difference)[0];

    if (!best || best.comparison.status !== "up") {
      return "Os preços da lista atual estão dentro do histórico recente.";
    }

    return `${best.item.name} está ${money(best.comparison.difference)} acima do histórico. Vale procurar oferta.`;
  }

  function renderAdmin(state) {
    const totals = allListTotals(state);
    const sharedLists = state.lists.filter((list) => list.sharedWith.length).length;

    return `
      <section class="section">
        <div class="section-header">
          <div>
            <p class="section-kicker">Painel</p>
            <h2 class="section-title">Administração</h2>
          </div>
          <span class="status-pill">${escapeHTML(state.admin.apiStatus)}</span>
        </div>

        <div class="admin-grid">
          <div class="metric"><span>Usuários</span><strong>${state.users.length}</strong></div>
          <div class="metric"><span>Listas</span><strong>${state.lists.length}</strong></div>
          <div class="metric"><span>Compartilhadas</span><strong>${sharedLists}</strong></div>
          <div class="metric"><span>Volume</span><strong>${money(totals.estimated)}</strong></div>
        </div>

        <div class="plain-card">
          <h3>Banco de dados</h3>
          <div class="card-list" style="margin-top:12px">
            <div class="admin-row"><span>Tabelas principais</span><strong>users, lists, items, purchases</strong></div>
            <div class="admin-row"><span>Backups</span><strong>${state.admin.backups}</strong></div>
            <div class="admin-row"><span>Região da nuvem</span><strong>${escapeHTML(state.admin.cloudRegion)}</strong></div>
          </div>
        </div>

        <div class="plain-card">
          <h3>API</h3>
          <div class="endpoint-list" style="margin-top:12px">
            ${renderEndpoint("GET", "/api/lists")}
            ${renderEndpoint("POST", "/api/lists")}
            ${renderEndpoint("PATCH", "/api/lists/{id}")}
            ${renderEndpoint("DELETE", "/api/lists/{id}")}
            ${renderEndpoint("POST", "/api/lists/{id}/items")}
            ${renderEndpoint("PATCH", "/api/items/{id}")}
            ${renderEndpoint("POST", "/api/lists/{id}/share")}
            ${renderEndpoint("GET", "/api/history")}
            ${renderEndpoint("POST", "/api/market-prices/search")}
            ${renderEndpoint("DELETE", "/api/items/{id}")}
          </div>
        </div>

        <div class="plain-card">
          <h3>Usuários e acesso</h3>
          <div class="card-list" style="margin-top:12px">
            ${state.users.map((user) => `
              <div class="admin-row">
                <span>${escapeHTML(user.email)}</span>
                <strong>${escapeHTML(user.plan)}</strong>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="chip-row">
          <button class="secondary-button" type="button" data-action="download-backup">${icon("cloud")} Backup</button>
          <button class="danger-button" type="button" data-action="reset-demo">Restaurar demo</button>
        </div>
      </section>
    `;
  }

  function renderEndpoint(method, path) {
    return `<div class="endpoint"><span class="method ${method.toLowerCase()}">${method}</span><code>${escapeHTML(path)}</code></div>`;
  }

  function renderDesktopInsights(state) {
    const totals = allListTotals(state);
    insights.innerHTML = `
      <div class="desktop-panel">
        <span class="status-pill">Sincronização em tempo real</span>
        <h2>Família, tablet e web na mesma lista.</h2>
        <p>O app salva automaticamente no banco local, replica alterações entre abas e já deixa a estrutura pronta para autenticação, nuvem e push em produção.</p>
        <div class="device-sync">
          <div class="device-card">${icon("phone")}<strong>Celular</strong><span>Modo supermercado com itens pendentes.</span></div>
          <div class="device-card">${icon("tablet")}<strong>Tablet</strong><span>Compartilhamento familiar e edição conjunta.</span></div>
          <div class="device-card">${icon("monitor")}<strong>Web</strong><span>Painel admin, API e relatórios.</span></div>
        </div>
        <div class="metric-grid">
          <div class="metric"><span>Total geral</span><strong>${money(totals.estimated)}</strong></div>
          <div class="metric"><span>Pendente</span><strong>${money(totals.pending)}</strong></div>
          <div class="metric"><span>Backup</span><strong>Ativo</strong></div>
        </div>
      </div>
    `;
  }

  function renderEmpty(title, text) {
    return `
      <div class="empty-state">
        <div>
          <h3>${escapeHTML(title)}</h3>
          <p>${escapeHTML(text)}</p>
        </div>
      </div>
    `;
  }

  function openSheet(html) {
    sheetContent.innerHTML = html;
    sheet.hidden = false;
    const focusTarget = sheet.querySelector("input, button, select");
    if (focusTarget) focusTarget.focus();
  }

  function closeSheet() {
    sheet.hidden = true;
    sheetContent.innerHTML = "";
  }

  function showToast(message) {
    window.clearTimeout(ui.toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    ui.toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  function openNewListSheet() {
    openSheet(`
      <div class="sheet-title">
        <h2 id="sheetTitle">Nova lista</h2>
        <button class="icon-button" type="button" data-action="close-sheet" aria-label="Fechar">×</button>
      </div>
      <form id="newListForm" class="form-grid">
        <div class="field">
          <label for="newListTitle">Nome</label>
          <input id="newListTitle" name="title" placeholder="Ex.: Compra do mês" required>
        </div>
        <button class="primary-button" type="submit">${icon("plus")} Criar lista</button>
      </form>
    `);
  }

  function openEditListSheet() {
    const state = api.getState();
    const list = activeList(state);
    if (!list) return;

    openSheet(`
      <div class="sheet-title">
        <h2 id="sheetTitle">Editar lista</h2>
        <button class="icon-button" type="button" data-action="close-sheet" aria-label="Fechar">×</button>
      </div>
      <form id="editListForm" class="form-grid">
        <input type="hidden" name="listId" value="${list.id}">
        <div class="field">
          <label for="editListTitle">Nome</label>
          <input id="editListTitle" name="title" value="${escapeHTML(list.title)}" required>
        </div>
        <div class="field">
          <label for="editListRecurring">Recorrência</label>
          <select id="editListRecurring" name="recurring">
            <option value="none" ${list.recurring === "none" ? "selected" : ""}>Sem recorrência</option>
            <option value="weekly" ${list.recurring === "weekly" ? "selected" : ""}>Semanal</option>
            <option value="monthly" ${list.recurring === "monthly" ? "selected" : ""}>Mensal</option>
          </select>
        </div>
        <button class="primary-button" type="submit">${icon("check")} Salvar alterações</button>
      </form>
    `);
  }

  function openDeleteListSheet() {
    const state = api.getState();
    const list = activeList(state);
    if (!list) return;

    openSheet(`
      <div class="sheet-title">
        <h2 id="sheetTitle">Excluir lista</h2>
        <button class="icon-button" type="button" data-action="close-sheet" aria-label="Fechar">×</button>
      </div>
      <div class="confirm-box">
        <strong>${escapeHTML(list.title)}</strong>
        <p>Essa ação remove a lista e todos os itens dela deste aparelho.</p>
      </div>
      <div class="form-actions">
        <button class="danger-button" type="button" data-action="confirm-delete-list" data-list-id="${list.id}">${icon("trash")} Excluir lista</button>
        <button class="secondary-button" type="button" data-action="close-sheet">Cancelar</button>
      </div>
    `);
  }

  function openAuthSheet() {
    const state = api.getState();
    openSheet(`
      <div class="sheet-title">
        <h2 id="sheetTitle">Entrar</h2>
        <button class="icon-button" type="button" data-action="close-sheet" aria-label="Fechar">×</button>
      </div>
      <form id="authForm" class="form-grid">
        <div class="field">
          <label for="loginEmail">E-mail</label>
          <input id="loginEmail" type="email" name="email" value="${escapeHTML(state.currentUser.email)}" required>
        </div>
        <button class="primary-button" type="submit">${icon("lock")} Entrar com e-mail</button>
      </form>
      <div class="chip-row" style="margin-top:12px">
        <button class="secondary-button" type="button" data-action="login-provider" data-provider="google">Google</button>
        <button class="secondary-button" type="button" data-action="login-provider" data-provider="apple">Apple</button>
      </div>
    `);
  }

  function openShareSheet() {
    const state = api.getState();
    const list = activeList(state);
    if (!list) return;
    const url = `${location.origin}${location.pathname}#share=${list.shareToken}`;
    const cloudStatus = cloudSync ? cloudSync.getStatus() : null;
    openSheet(`
      <div class="sheet-title">
        <h2 id="sheetTitle">Compartilhar lista</h2>
        <button class="icon-button" type="button" data-action="close-sheet" aria-label="Fechar">×</button>
      </div>
      <div class="plain-card" style="margin-bottom:12px">
        <h3>Compartilhar somente esta lista</h3>
        <p>${list.cloudShared ? "Esta lista está editável para os convidados em tempo real." : "As outras listas continuam privadas neste aparelho."}</p>
        <p>${cloudStatus && cloudStatus.enabled ? `Código da família: ${escapeHTML(cloudStatus.familyId)} · ${escapeHTML(cloudStatus.message)}` : "Configure a nuvem antes de ativar edição compartilhada."}</p>
        <div class="chip-row" style="margin-top:12px">
          <button class="secondary-button" type="button" data-action="open-family-cloud">${icon("cloud")} Configurar</button>
          <button class="secondary-button" type="button" data-action="sync-current-list">${icon("cloud")} Ativar nesta lista</button>
          <button class="secondary-button" type="button" data-action="copy-family-invite">${icon("share")} Convite desta lista</button>
          ${list.cloudShared ? `<button class="ghost-button danger-ghost" type="button" data-action="unshare-current-list">Parar compartilhamento</button>` : ""}
        </div>
      </div>
      <form id="shareForm" class="form-grid">
        <div class="field">
          <label for="shareEmail">E-mail da pessoa</label>
          <input id="shareEmail" type="email" name="email" placeholder="pessoa@email.com" required>
        </div>
        <button class="primary-button" type="submit">${icon("share")} Convidar</button>
      </form>
      <div class="plain-card" style="margin-top:12px">
        <h3>Link da lista</h3>
        <p>${escapeHTML(url)}</p>
        <button class="secondary-button" type="button" data-action="copy-share" data-url="${escapeHTML(url)}" style="margin-top:12px">Copiar link</button>
      </div>
    `);
  }

  function openFamilyCloudSheet() {
    const status = cloudSync ? cloudSync.getStatus() : { familyId: "familia-silva", enabled: false, message: "Local" };
    const sampleConfig = {
      apiKey: "SUA_API_KEY",
      authDomain: "seu-projeto.firebaseapp.com",
      projectId: "seu-projeto",
      storageBucket: "seu-projeto.appspot.com",
      messagingSenderId: "000000000000",
      appId: "1:000000000000:web:000000000000"
    };

    openSheet(`
      <div class="sheet-title">
        <h2 id="sheetTitle">Compartilhamento familiar</h2>
        <button class="icon-button" type="button" data-action="close-sheet" aria-label="Fechar">×</button>
      </div>
      <div class="plain-card" style="margin-bottom:12px">
        <h3>Status</h3>
        <p>${escapeHTML(status.message)} · código ${escapeHTML(status.familyId)}</p>
        <p>Ao conectar, só as listas que você compartilhar entram na nuvem. Listas individuais não são enviadas.</p>
      </div>
      <form id="cloudConfigForm" class="form-grid">
        <div class="field">
          <label for="familyId">Código da família</label>
          <input id="familyId" name="familyId" value="${escapeHTML(status.familyId)}" required>
        </div>
        <div class="field">
          <label for="firebaseConfig">Configuração Firebase</label>
          <textarea id="firebaseConfig" name="firebaseConfig" rows="8" placeholder='${escapeHTML(JSON.stringify(sampleConfig, null, 2))}' required></textarea>
        </div>
        <button class="primary-button" type="submit">${icon("cloud")} Ativar nuvem</button>
      </form>
      <div class="chip-row" style="margin-top:12px">
        <button class="secondary-button" type="button" data-action="copy-family-invite">${icon("share")} Copiar convite</button>
        <button class="ghost-button danger-ghost" type="button" data-action="disconnect-cloud">Usar só neste aparelho</button>
      </div>
    `);
  }

  function openBarcodeSheet() {
    openSheet(`
      <div class="sheet-title">
        <h2 id="sheetTitle">Código de barras</h2>
        <button class="icon-button" type="button" data-action="close-sheet" aria-label="Fechar">×</button>
      </div>
      <form id="barcodeForm" class="form-grid">
        <div class="field">
          <label for="barcodeValue">Código</label>
          <input id="barcodeValue" name="barcode" inputmode="numeric" placeholder="7891000100103" required>
        </div>
        <button class="primary-button" type="submit">${icon("barcode")} Adicionar produto</button>
      </form>
    `);
  }

  function openEditItemSheet(itemId) {
    const state = api.getState();
    const list = activeList(state);
    if (!list) return;
    const item = list.items.find((entry) => entry.id === itemId);
    if (!item) return;

    openSheet(`
      <div class="sheet-title">
        <h2 id="sheetTitle">Editar item</h2>
        <button class="icon-button" type="button" data-action="close-sheet" aria-label="Fechar">×</button>
      </div>
      <form id="editItemForm" class="form-grid">
        <input type="hidden" name="listId" value="${list.id}">
        <input type="hidden" name="itemId" value="${item.id}">
        <div class="field">
          <label for="editItemName">Produto</label>
          <input id="editItemName" name="name" value="${escapeHTML(item.name)}" required>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="editItemQuantity">Quantidade</label>
            <input id="editItemQuantity" name="quantity" inputmode="decimal" value="${item.quantity}" required>
          </div>
          <div class="field">
            <label for="editItemUnit">Unidade</label>
            <select id="editItemUnit" name="unit">${unitOptions(item.unit)}</select>
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="editItemPrice">Preço estimado</label>
            <input id="editItemPrice" name="price" inputmode="decimal" value="${String(item.price).replace(".", ",")}">
          </div>
          <div class="field">
            <label for="editItemCategory">Categoria</label>
            <select id="editItemCategory" name="categoryId">${categoryOptions(item.categoryId)}</select>
          </div>
        </div>
        <button class="primary-button" type="submit">${icon("check")} Salvar item</button>
      </form>
    `);
  }

  function openDeleteItemSheet(itemId) {
    const state = api.getState();
    const list = activeList(state);
    if (!list) return;
    const item = list.items.find((entry) => entry.id === itemId);
    if (!item) return;

    openSheet(`
      <div class="sheet-title">
        <h2 id="sheetTitle">Excluir item</h2>
        <button class="icon-button" type="button" data-action="close-sheet" aria-label="Fechar">×</button>
      </div>
      <div class="confirm-box">
        <strong>${escapeHTML(item.name)}</strong>
        <p>O item será removido da lista ${escapeHTML(list.title)}.</p>
      </div>
      <div class="form-actions">
        <button class="danger-button" type="button" data-action="confirm-delete-item" data-list-id="${list.id}" data-item-id="${item.id}">${icon("trash")} Excluir item</button>
        <button class="secondary-button" type="button" data-action="close-sheet">Cancelar</button>
      </div>
    `);
  }

  function openAIPriceSheet() {
    const state = api.getState();
    const list = activeList(state);
    if (!list || !priceAI) return;
    const estimate = priceAI.estimateList(list);
    const confidence = Math.round(estimate.confidence * 100);

    openSheet(`
      <div class="sheet-title">
        <h2 id="sheetTitle">Estimativa IA</h2>
        <button class="icon-button" type="button" data-action="close-sheet" aria-label="Fechar">×</button>
      </div>
      <div class="form-grid">
        <div class="ai-summary">
          <span class="status-pill">${icon("spark")} ${escapeHTML(estimate.source.name)}</span>
          <strong>${money(estimate.estimated)}</strong>
          <p>Faixa provável: ${money(estimate.low)} a ${money(estimate.high)} · confiança ${confidence}%.</p>
          <div class="source-links">
            ${estimate.sources.map((source) => `
              <a class="source-link" href="${source.offersUrl}" target="_blank" rel="noopener noreferrer">${escapeHTML(source.name)}</a>
            `).join("")}
          </div>
        </div>
        <div class="estimate-list">
          ${estimate.items.map((item) => `
            <div class="estimate-row">
              <div>
                <strong>${escapeHTML(item.name)}</strong>
                <span>${escapeHTML(item.sourceLabel || "Sem referência compatível")} · ${Math.round(item.confidence * 100)}%</span>
                <small>${escapeHTML(item.keywords[0])}</small>
              </div>
              <div>
                <strong>${money(item.subtotal)}</strong>
                <span>${money(item.unitPrice)} / ${escapeHTML(item.priceUnit || item.unit)}</span>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `);
  }

  function download(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportImage() {
    const state = api.getState();
    const list = activeList(state);
    if (!list) return;
    const rows = list.items.slice(0, 14).map((item, index) => {
      const y = 158 + index * 32;
      const subtotal = money(api.itemSubtotal(item));
      return `
        <text x="42" y="${y}" font-size="18" fill="#1d2521">${escapeHTML(item.bought ? "✓" : "□")} ${escapeHTML(item.name)}</text>
        <text x="548" y="${y}" font-size="16" text-anchor="end" fill="#66736d">${escapeHTML(subtotal)}</text>
      `;
    }).join("");
    const total = money(api.listTotals(list).estimated);
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="600" height="760" viewBox="0 0 600 760">
        <rect width="600" height="760" rx="24" fill="#f7faf6"/>
        <rect x="24" y="24" width="552" height="712" rx="16" fill="#ffffff" stroke="#dfe7e2"/>
        <text x="42" y="72" font-size="24" font-weight="800" fill="#2f8c6b">Compra Clara</text>
        <text x="42" y="112" font-size="34" font-weight="900" fill="#1d2521">${escapeHTML(list.title)}</text>
        <text x="548" y="112" font-size="22" font-weight="800" text-anchor="end" fill="#f27a5e">${escapeHTML(total)}</text>
        ${rows}
      </svg>
    `;
    download(`${list.title.replace(/\s+/g, "-").toLowerCase()}.svg`, svg, "image/svg+xml");
    showToast("Imagem da lista exportada.");
  }

  function shareWhatsApp() {
    const state = api.getState();
    const list = activeList(state);
    if (!list) return;
    const url = `https://wa.me/?text=${encodeURIComponent(api.listAsText(list))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function enableNotifications() {
    if (!("Notification" in window)) {
      showToast("Notificações não estão disponíveis neste navegador.");
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      api.setNotifications(true);
      new Notification("Compra Clara", {
        body: "Lembrete de compras ativado.",
        icon: "./assets/icon.svg"
      });
      showToast("Lembrete ativado.");
    } else {
      showToast("Permissão de notificação não concedida.");
    }
  }

  function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const input = document.getElementById("itemName");
    if (!SpeechRecognition || !input) {
      showToast("Entrada por voz indisponível. Digite o produto.");
      if (input) input.focus();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "pt-BR";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => showToast("Ouvindo produto...");
    recognition.onerror = () => showToast("Não consegui ouvir. Tente novamente.");
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      input.value = transcript;
      updateDetectedCategory();
      document.getElementById("itemQuantity").focus();
    };
    recognition.start();
  }

  function updateDetectedCategory() {
    const input = document.getElementById("itemName");
    const categorySelect = document.getElementById("itemCategory");
    const live = document.getElementById("detectedCategory");
    if (!input || !categorySelect || !live) return;
    if (categorySelect.value !== "auto") return;
    const category = getCategory(api.inferCategory(input.value));
    live.textContent = `Categoria detectada: ${category.name}`;
  }

  function handleTabClick(target) {
    ui.view = target.dataset.tab;
    render();
    screen.scrollTo({ top: 0 });
  }

  async function handleAction(action, target) {
    const state = api.getState();
    const list = activeList(state);

    if (action === "open-new-list") openNewListSheet();
    if (action === "open-auth") openAuthSheet();
    if (action === "toggle-theme") toggleTheme();
    if (action === "go-admin") {
      ui.view = "admin";
      render();
    }
    if (action === "close-sheet") closeSheet();
    if (action === "open-list") {
      ui.activeListId = target.dataset.listId;
      ui.view = "list";
      render();
    }
    if (action === "edit-list") openEditListSheet();
    if (action === "delete-list") openDeleteListSheet();
    if (action === "confirm-delete-list") {
      const deleting = state.lists.find((entry) => entry.id === target.dataset.listId);
      if (deleting && deleting.cloudShared && cloudSync) {
        await cloudSync.unshareList(deleting.id);
      }
      api.deleteList(target.dataset.listId);
      const nextState = api.getState();
      ui.activeListId = nextState.lists[0] ? nextState.lists[0].id : null;
      ui.view = nextState.lists.length ? "home" : "list";
      closeSheet();
      showToast("Lista excluída.");
      render();
    }
    if (action === "share-list") openShareSheet();
    if (action === "open-family-cloud") openFamilyCloudSheet();
    if (action === "disconnect-cloud" && cloudSync) {
      cloudSync.clearConfig();
      closeSheet();
      showToast("Sincronização em nuvem desligada.");
      render();
    }
    if (action === "copy-family-invite" && cloudSync) {
      const text = cloudSync.inviteText(list);
      navigator.clipboard.writeText(text).then(
        () => showToast("Convite desta lista copiado."),
        () => showToast("Convite: " + cloudSync.getStatus().familyId)
      );
    }
    if (action === "sync-current-list" && cloudSync && list) {
      const ok = await cloudSync.shareList(list);
      closeSheet();
      showToast(ok ? "Somente esta lista foi compartilhada." : "Configure a nuvem para compartilhar.");
      render();
    }
    if (action === "unshare-current-list" && cloudSync && list) {
      await cloudSync.unshareList(list.id);
      closeSheet();
      showToast("Compartilhamento desta lista foi removido.");
      render();
    }
    if (action === "copy-share") {
      navigator.clipboard.writeText(target.dataset.url).then(() => showToast("Link copiado."));
    }
    if (action === "complete-list" && list) {
      api.completeList(list.id);
      showToast("Compra salva no histórico.");
      render();
    }
    if (action === "toggle-item" && list) {
      api.toggleItem(list.id, target.dataset.itemId);
      render();
    }
    if (action === "edit-item" && list) {
      openEditItemSheet(target.dataset.itemId);
    }
    if (action === "remove-item" && list) {
      openDeleteItemSheet(target.dataset.itemId);
    }
    if (action === "confirm-delete-item") {
      api.removeItem(target.dataset.listId, target.dataset.itemId);
      closeSheet();
      showToast("Item excluído.");
      render();
    }
    if (action === "use-suggestion" && list) {
      api.addItem(list.id, {
        name: target.dataset.name,
        quantity: 1,
        unit: target.dataset.unit || "un",
        price: numberFrom(target.dataset.price),
        categoryId: target.dataset.category
      });
      showToast(`${target.dataset.name} adicionado.`);
      render();
    }
    if (action === "enable-notifications") enableNotifications();
    if (action === "start-voice") startVoice();
    if (action === "set-recurring" && list) {
      api.setRecurring(list.id, target.dataset.recurring);
      showToast("Recorrência atualizada.");
      render();
    }
    if (action === "scan-barcode") openBarcodeSheet();
    if (action === "open-ai-price") openAIPriceSheet();
    if (action === "refresh-market-prices" && list) {
      showToast("Buscando preços online por palavras-chave...");
      const result = await priceAI.refreshOnlinePrices(list);
      render();
      if (result.status === "matched") {
        showToast(`${result.matched} itens encontrados com compatibilidade segura.`);
      } else if (result.status === "no-compatible-result") {
        showToast("Busca feita, mas nenhum resultado passou na compatibilidade.");
      } else {
        showToast("Busca online precisa do endpoint de pesquisa configurado.");
      }
    }
    if (action === "export-pdf") window.print();
    if (action === "export-image") exportImage();
    if (action === "share-whatsapp") shareWhatsApp();
    if (action === "download-backup") {
      download("compra-clara-backup.json", api.exportBackup(), "application/json");
      showToast("Backup exportado.");
    }
    if (action === "reset-demo") {
      api.reset();
      showToast("Dados de demonstração restaurados.");
      render();
    }
    if (action === "login-provider") {
      api.login(target.dataset.provider);
      closeSheet();
      showToast(`Login ${target.dataset.provider} conectado.`);
      render();
    }
  }

  async function handleSubmit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    event.preventDefault();

    const state = api.getState();
    const list = activeList(state);
    const data = new FormData(form);

    if (form.id === "newListForm") {
      const created = api.createList(data.get("title"));
      ui.activeListId = created.id;
      ui.view = "list";
      closeSheet();
      showToast("Lista criada.");
      render();
    }

    if (form.id === "editListForm") {
      api.updateList(data.get("listId"), {
        title: data.get("title"),
        recurring: data.get("recurring")
      });
      closeSheet();
      showToast("Lista atualizada.");
      render();
    }

    if (form.id === "itemForm" && list) {
      api.addItem(list.id, {
        name: data.get("name"),
        quantity: numberFrom(data.get("quantity")),
        unit: data.get("unit"),
        price: numberFrom(data.get("price")),
        categoryId: data.get("categoryId")
      });
      form.reset();
      document.getElementById("itemQuantity").value = "1";
      document.getElementById("itemName").focus();
      showToast("Produto adicionado.");
      render();
    }

    if (form.id === "editItemForm") {
      api.updateItem(data.get("listId"), data.get("itemId"), {
        name: data.get("name"),
        quantity: numberFrom(data.get("quantity")),
        unit: data.get("unit"),
        price: numberFrom(data.get("price")),
        categoryId: data.get("categoryId")
      });
      closeSheet();
      showToast("Item atualizado.");
      render();
    }

    if (form.id === "shareForm" && list) {
      const sharedList = api.shareList(list.id, data.get("email"));
      if (cloudSync && sharedList) {
        await cloudSync.shareList(sharedList);
      }
      closeSheet();
      showToast("Esta lista foi compartilhada para edição.");
      render();
    }

    if (form.id === "cloudConfigForm" && cloudSync) {
      try {
        const config = JSON.parse(String(data.get("firebaseConfig") || ""));
        const ok = await cloudSync.connect(config, data.get("familyId"));
        closeSheet();
        showToast(ok ? "Família conectada em tempo real." : "Não consegui conectar a nuvem.");
        render();
      } catch {
        showToast("Cole uma configuração Firebase válida em JSON.");
      }
    }

    if (form.id === "authForm") {
      api.login("email", data.get("email"));
      closeSheet();
      showToast("Sessão atualizada.");
      render();
    }

    if (form.id === "barcodeForm" && list) {
      const added = api.addBarcodeItem(list.id, data.get("barcode"));
      if (added) {
        closeSheet();
        showToast(`${added.name} adicionado.`);
        render();
      } else {
        showToast("Código não encontrado no catálogo demo.");
      }
    }

    if (form.id === "budgetForm") {
      api.updateBudget(numberFrom(data.get("monthlyBudget")));
      showToast("Orçamento atualizado.");
      render();
    }
  }

  document.addEventListener("click", (event) => {
    const tabTarget = event.target.closest("[data-tab]");
    if (tabTarget) {
      handleTabClick(tabTarget);
      return;
    }

    const actionTarget = event.target.closest("[data-action]");
    if (actionTarget) {
      handleAction(actionTarget.dataset.action, actionTarget);
    }
  });

  document.addEventListener("submit", handleSubmit);

  document.addEventListener("change", (event) => {
    if (event.target.id === "listSelect") {
      ui.activeListId = event.target.value;
      render();
    }
  });

  document.addEventListener("input", (event) => {
    if (event.target.id === "itemName") {
      updateDetectedCategory();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !sheet.hidden) closeSheet();
    if (event.key === "Enter") {
      const card = event.target.closest(".list-card");
      if (card) {
        ui.activeListId = card.dataset.listId;
        ui.view = "list";
        render();
      }
    }
  });

  sheet.addEventListener("click", (event) => {
    if (event.target === sheet) closeSheet();
  });

  db.subscribe(() => render());
  if (cloudSync) cloudSync.subscribe(() => render());

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  }

  applyTheme(preferredTheme());
  render();
})();
