(function () {
  const STORAGE_KEY = "compra-clara-db-v1";
  const CHANNEL_NAME = "compra-clara-sync";

  const categories = [
    { id: "alimentos", name: "Alimentos", color: "#2f8c6b", accent: "#e5f3ed" },
    { id: "bebidas", name: "Bebidas", color: "#4169e1", accent: "#e8edff" },
    { id: "limpeza", name: "Limpeza", color: "#1f7a8c", accent: "#e3f4f7" },
    { id: "higiene", name: "Higiene", color: "#9a6f2d", accent: "#fff1d8" },
    { id: "frios", name: "Frios", color: "#5c6ac4", accent: "#eceefe" },
    { id: "carnes", name: "Carnes", color: "#c94d35", accent: "#ffe9e4" },
    { id: "hortifruti", name: "Hortifruti", color: "#5d9c32", accent: "#edf8e7" },
    { id: "outros", name: "Outros", color: "#5c6670", accent: "#eef1f4" }
  ];

  const productDictionary = {
    arroz: "alimentos",
    feijao: "alimentos",
    feijão: "alimentos",
    macarrao: "alimentos",
    macarrão: "alimentos",
    cafe: "alimentos",
    café: "alimentos",
    acucar: "alimentos",
    açúcar: "alimentos",
    oleo: "alimentos",
    óleo: "alimentos",
    leite: "frios",
    queijo: "frios",
    iogurte: "frios",
    presunto: "frios",
    manteiga: "frios",
    agua: "bebidas",
    água: "bebidas",
    suco: "bebidas",
    refrigerante: "bebidas",
    cerveja: "bebidas",
    detergente: "limpeza",
    sabao: "limpeza",
    sabão: "limpeza",
    desinfetante: "limpeza",
    amaciante: "limpeza",
    agua_sanitaria: "limpeza",
    shampoo: "higiene",
    sabonete: "higiene",
    pasta: "higiene",
    escova: "higiene",
    fralda: "higiene",
    frango: "carnes",
    carne: "carnes",
    peixe: "carnes",
    patinho: "carnes",
    alcatra: "carnes",
    banana: "hortifruti",
    maca: "hortifruti",
    maçã: "hortifruti",
    tomate: "hortifruti",
    alface: "hortifruti",
    cebola: "hortifruti",
    batata: "hortifruti",
    cenoura: "hortifruti"
  };

  const barcodeCatalog = {
    "7891000100103": { name: "Leite integral", quantity: 1, unit: "un", price: 5.79, categoryId: "frios" },
    "7891910000197": { name: "Arroz tipo 1", quantity: 1, unit: "kg", price: 27.9, categoryId: "alimentos" },
    "7894900011517": { name: "Refrigerante cola", quantity: 1, unit: "un", price: 8.49, categoryId: "bebidas" },
    "7891150035958": { name: "Detergente neutro", quantity: 1, unit: "un", price: 2.59, categoryId: "limpeza" }
  };

  const listeners = new Set();
  const channel = "BroadcastChannel" in window ? new BroadcastChannel(CHANNEL_NAME) : null;

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function todayOffset(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString();
  }

  function seedState() {
    return {
      meta: {
        version: 1,
        updatedAt: new Date().toISOString(),
        syncDevice: "web",
        cloudBackup: true
      },
      currentUser: {
        id: "user_family",
        name: "Família Silva",
        email: "familia@compras.local",
        plan: "premium",
        providers: ["email"],
        monthlyBudget: 1800,
        notificationsEnabled: false
      },
      users: [
        { id: "user_family", name: "Família Silva", email: "familia@compras.local", plan: "premium", status: "ativo" },
        { id: "user_maria", name: "Maria", email: "maria@compras.local", plan: "free", status: "convidado" },
        { id: "user_admin", name: "Admin", email: "admin@compras.local", plan: "admin", status: "ativo" }
      ],
      categories,
      lists: [
        {
          id: "list_week",
          title: "Compra da semana",
          createdAt: todayOffset(-2),
          updatedAt: todayOffset(0),
          sharedWith: ["maria@compras.local"],
          shareToken: "CLARA-SEMANA",
          cloudShared: false,
          recurring: "weekly",
          items: [
            { id: "item_rice", name: "Arroz tipo 1", quantity: 5, unit: "kg", price: 27.9, categoryId: "alimentos", bought: false, addedBy: "Família Silva" },
            { id: "item_beans", name: "Feijão carioca", quantity: 2, unit: "kg", price: 8.99, categoryId: "alimentos", bought: false, addedBy: "Família Silva" },
            { id: "item_milk", name: "Leite integral", quantity: 6, unit: "un", price: 5.79, categoryId: "frios", bought: true, addedBy: "Maria" },
            { id: "item_banana", name: "Banana prata", quantity: 1.5, unit: "kg", price: 6.49, categoryId: "hortifruti", bought: false, addedBy: "Família Silva" },
            { id: "item_detergent", name: "Detergente neutro", quantity: 3, unit: "un", price: 2.59, categoryId: "limpeza", bought: false, addedBy: "Maria" }
          ]
        },
        {
          id: "list_bbq",
          title: "Churrasco de sábado",
          createdAt: todayOffset(-1),
          updatedAt: todayOffset(-1),
          sharedWith: [],
          shareToken: "CLARA-BBQ",
          cloudShared: false,
          recurring: "none",
          items: [
            { id: "item_meat", name: "Alcatra", quantity: 2, unit: "kg", price: 49.9, categoryId: "carnes", bought: false, addedBy: "Família Silva" },
            { id: "item_soda", name: "Refrigerante cola", quantity: 3, unit: "un", price: 8.49, categoryId: "bebidas", bought: false, addedBy: "Família Silva" },
            { id: "item_bread", name: "Pão de alho", quantity: 4, unit: "un", price: 7.99, categoryId: "alimentos", bought: false, addedBy: "Família Silva" }
          ]
        }
      ],
      history: [
        {
          id: "hist_april",
          listTitle: "Compra mensal",
          date: todayOffset(-28),
          total: 642.71,
          items: [
            { name: "Arroz tipo 1", quantity: 5, unit: "kg", price: 26.5, categoryId: "alimentos" },
            { name: "Feijão carioca", quantity: 2, unit: "kg", price: 8.49, categoryId: "alimentos" },
            { name: "Leite integral", quantity: 8, unit: "un", price: 5.49, categoryId: "frios" },
            { name: "Detergente neutro", quantity: 4, unit: "un", price: 2.39, categoryId: "limpeza" },
            { name: "Banana prata", quantity: 2, unit: "kg", price: 5.99, categoryId: "hortifruti" }
          ]
        },
        {
          id: "hist_march",
          listTitle: "Reposição rápida",
          date: todayOffset(-47),
          total: 184.8,
          items: [
            { name: "Leite integral", quantity: 6, unit: "un", price: 5.69, categoryId: "frios" },
            { name: "Shampoo", quantity: 1, unit: "un", price: 18.9, categoryId: "higiene" },
            { name: "Tomate", quantity: 1.2, unit: "kg", price: 7.8, categoryId: "hortifruti" },
            { name: "Refrigerante cola", quantity: 2, unit: "un", price: 8.2, categoryId: "bebidas" }
          ]
        }
      ],
      notifications: [
        { id: "note_week", title: "Compra semanal", when: "Sexta-feira, 18:00", enabled: true }
      ],
      admin: {
        realtimeStatus: "online",
        apiStatus: "operacional",
        cloudRegion: "sa-east-1",
        backups: 18
      }
    };
  }

  function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      const state = seedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return state;
    }

    try {
      const parsed = JSON.parse(saved);
      return {
        ...seedState(),
        ...parsed,
        categories,
        meta: { ...seedState().meta, ...parsed.meta }
      };
    } catch (error) {
      console.warn("Falha ao ler banco local. Restaurando seed.", error);
      const state = seedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return state;
    }
  }

  function saveState(state, options = {}) {
    const next = {
      ...state,
      meta: {
        ...state.meta,
        updatedAt: new Date().toISOString()
      }
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    notify(next);

    if (channel && options.broadcast !== false) {
      channel.postMessage({ type: "state-updated", updatedAt: next.meta.updatedAt });
    }

    if (options.cloud !== false && window.CompraClaraCloudSync) {
      window.CompraClaraCloudSync.scheduleUpload(next);
    }

    return next;
  }

  function notify(state) {
    listeners.forEach((listener) => listener(state));
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function reset() {
    const state = seedState();
    saveState(state);
    return state;
  }

  function exportBackup() {
    return JSON.stringify(loadState(), null, 2);
  }

  if (channel) {
    channel.addEventListener("message", (event) => {
      if (event.data && event.data.type === "state-updated") {
        notify(loadState());
      }
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      notify(loadState());
    }
  });

  window.CompraClaraDB = {
    categories,
    productDictionary,
    barcodeCatalog,
    uid,
    loadState,
    saveState,
    subscribe,
    reset,
    exportBackup
  };
})();
