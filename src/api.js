(function () {
  const db = window.CompraClaraDB;

  function normalizeText(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function inferCategory(productName) {
    const normalized = normalizeText(productName).replace(/\s+/g, "_");
    const words = normalized.split(/[\s_-]+/);

    if (db.productDictionary[normalized]) {
      return db.productDictionary[normalized];
    }

    for (const word of words) {
      if (db.productDictionary[word]) {
        return db.productDictionary[word];
      }
    }

    return "outros";
  }

  function itemSubtotal(item) {
    return Number(item.quantity || 0) * Number(item.price || 0);
  }

  function listTotals(list) {
    return list.items.reduce(
      (totals, item) => {
        const subtotal = itemSubtotal(item);
        totals.estimated += subtotal;
        if (item.bought) totals.bought += subtotal;
        else totals.pending += subtotal;
        return totals;
      },
      { estimated: 0, bought: 0, pending: 0 }
    );
  }

  function withState(mutator) {
    const state = db.loadState();
    const result = mutator(state);
    db.saveState(state);
    return result;
  }

  function findList(state, listId) {
    return state.lists.find((list) => list.id === listId);
  }

  function createList(title) {
    return withState((state) => {
      const list = {
        id: db.uid("list"),
        title: title || "Nova lista",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        sharedWith: [],
        shareToken: `CLARA-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        cloudShared: false,
        recurring: "none",
        items: []
      };
      state.lists.unshift(list);
      return list;
    });
  }

  function updateList(listId, payload) {
    return withState((state) => {
      const list = findList(state, listId);
      if (!list) return null;

      if (payload.title !== undefined) {
        const title = String(payload.title || "").trim();
        if (title) list.title = title;
      }

      if (payload.recurring !== undefined) {
        list.recurring = payload.recurring || "none";
      }

      list.updatedAt = new Date().toISOString();
      return list;
    });
  }

  function deleteList(listId) {
    return withState((state) => {
      const before = state.lists.length;
      state.lists = state.lists.filter((list) => list.id !== listId);
      return state.lists.length < before;
    });
  }

  function addItem(listId, payload) {
    return withState((state) => {
      const list = findList(state, listId);
      if (!list) return null;

      const categoryId = payload.categoryId && payload.categoryId !== "auto"
        ? payload.categoryId
        : inferCategory(payload.name);

      const item = {
        id: db.uid("item"),
        name: payload.name || "Item",
        quantity: Number(payload.quantity || 1),
        unit: payload.unit || "un",
        price: Number(payload.price || 0),
        categoryId,
        bought: false,
        addedBy: state.currentUser.name,
        barcode: payload.barcode || null
      };

      list.items.push(item);
      list.updatedAt = new Date().toISOString();
      return item;
    });
  }

  function addBarcodeItem(listId, barcode) {
    const item = db.barcodeCatalog[String(barcode || "").trim()];
    if (!item) return null;
    return addItem(listId, { ...item, barcode });
  }

  function updateItem(listId, itemId, payload) {
    return withState((state) => {
      const list = findList(state, listId);
      if (!list) return null;
      const item = list.items.find((entry) => entry.id === itemId);
      if (!item) return null;

      if (payload.name !== undefined) {
        const name = String(payload.name || "").trim();
        if (name) item.name = name;
      }

      if (payload.quantity !== undefined) item.quantity = Number(payload.quantity || 1);
      if (payload.unit !== undefined) item.unit = payload.unit || "un";
      if (payload.price !== undefined) item.price = Number(payload.price || 0);
      if (payload.categoryId !== undefined) {
        item.categoryId = payload.categoryId && payload.categoryId !== "auto"
          ? payload.categoryId
          : inferCategory(item.name);
      }

      list.updatedAt = new Date().toISOString();
      return item;
    });
  }

  function toggleItem(listId, itemId) {
    return withState((state) => {
      const list = findList(state, listId);
      if (!list) return null;
      const item = list.items.find((entry) => entry.id === itemId);
      if (!item) return null;
      item.bought = !item.bought;
      list.updatedAt = new Date().toISOString();
      return item;
    });
  }

  function removeItem(listId, itemId) {
    return withState((state) => {
      const list = findList(state, listId);
      if (!list) return false;
      list.items = list.items.filter((item) => item.id !== itemId);
      list.updatedAt = new Date().toISOString();
      return true;
    });
  }

  function shareList(listId, email) {
    return withState((state) => {
      const list = findList(state, listId);
      if (!list) return null;
      const normalizedEmail = String(email || "").trim().toLowerCase();
      if (normalizedEmail && !list.sharedWith.includes(normalizedEmail)) {
        list.sharedWith.push(normalizedEmail);
      }
      list.updatedAt = new Date().toISOString();
      return list;
    });
  }

  function completeList(listId) {
    return withState((state) => {
      const list = findList(state, listId);
      if (!list) return null;
      const totals = listTotals(list);
      const purchase = {
        id: db.uid("hist"),
        listTitle: list.title,
        date: new Date().toISOString(),
        total: totals.estimated,
        items: list.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          price: item.price,
          categoryId: item.categoryId
        }))
      };
      state.history.unshift(purchase);
      list.items = list.items.map((item) => ({ ...item, bought: true }));
      list.updatedAt = new Date().toISOString();
      return purchase;
    });
  }

  function setRecurring(listId, recurring) {
    return withState((state) => {
      const list = findList(state, listId);
      if (!list) return null;
      list.recurring = recurring;
      list.updatedAt = new Date().toISOString();
      return list;
    });
  }

  function updateBudget(monthlyBudget) {
    return withState((state) => {
      state.currentUser.monthlyBudget = Number(monthlyBudget || 0);
      return state.currentUser.monthlyBudget;
    });
  }

  function login(provider, email) {
    return withState((state) => {
      const providerName = provider || "email";
      state.currentUser = {
        ...state.currentUser,
        email: email || state.currentUser.email,
        providers: Array.from(new Set([...(state.currentUser.providers || []), providerName]))
      };
      return state.currentUser;
    });
  }

  function setNotifications(enabled) {
    return withState((state) => {
      state.currentUser.notificationsEnabled = Boolean(enabled);
      return state.currentUser.notificationsEnabled;
    });
  }

  function mostPurchased(state) {
    const map = new Map();
    const add = (item, source) => {
      const key = normalizeText(item.name);
      if (!key) return;
      const current = map.get(key) || {
        name: item.name,
        categoryId: item.categoryId || inferCategory(item.name),
        unit: item.unit || "un",
        price: Number(item.price || 0),
        count: 0,
        source
      };
      current.count += 1;
      current.price = Number(item.price || current.price || 0);
      map.set(key, current);
    };

    state.history.forEach((purchase) => purchase.items.forEach((item) => add(item, "history")));
    state.lists.forEach((list) => list.items.forEach((item) => {
      if (item.bought) add(item, "list");
    }));

    return Array.from(map.values()).sort((a, b) => b.count - a.count).slice(0, 8);
  }

  function monthlySpend(state) {
    const now = new Date();
    return state.history
      .filter((purchase) => {
        const date = new Date(purchase.date);
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      })
      .reduce((total, purchase) => total + Number(purchase.total || 0), 0);
  }

  function categoryTotals(state) {
    const totals = {};
    const collect = (item) => {
      const categoryId = item.categoryId || inferCategory(item.name);
      totals[categoryId] = (totals[categoryId] || 0) + itemSubtotal(item);
    };

    state.history.forEach((purchase) => purchase.items.forEach(collect));
    state.lists.forEach((list) => list.items.forEach(collect));
    return totals;
  }

  function compareItemPrice(state, itemName, currentPrice) {
    const key = normalizeText(itemName);
    const matches = [];

    state.history.forEach((purchase) => {
      purchase.items.forEach((item) => {
        if (normalizeText(item.name) === key) matches.push(Number(item.price || 0));
      });
    });

    if (!matches.length) {
      return { status: "new", label: "Sem histórico", difference: 0 };
    }

    const average = matches.reduce((total, price) => total + price, 0) / matches.length;
    const difference = Number(currentPrice || 0) - average;
    return {
      status: difference > 0 ? "up" : difference < 0 ? "down" : "same",
      label: difference > 0 ? "Acima do histórico" : difference < 0 ? "Abaixo do histórico" : "Preço estável",
      difference
    };
  }

  function listAsText(list) {
    const totals = listTotals(list);
    const lines = [
      `Compra Clara - ${list.title}`,
      `Total estimado: ${totals.estimated.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}`,
      ""
    ];

    list.items.forEach((item) => {
      const mark = item.bought ? "x" : " ";
      const subtotal = itemSubtotal(item).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
      lines.push(`[${mark}] ${item.name} - ${item.quantity} ${item.unit} - ${subtotal}`);
    });

    return lines.join("\n");
  }

  window.CompraClaraAPI = {
    getState: db.loadState,
    saveState: db.saveState,
    reset: db.reset,
    exportBackup: db.exportBackup,
    inferCategory,
    itemSubtotal,
    listTotals,
    createList,
    updateList,
    deleteList,
    addItem,
    addBarcodeItem,
    updateItem,
    toggleItem,
    removeItem,
    shareList,
    completeList,
    setRecurring,
    updateBudget,
    login,
    setNotifications,
    mostPurchased,
    monthlySpend,
    categoryTotals,
    compareItemPrice,
    listAsText
  };
})();
