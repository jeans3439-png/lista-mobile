(function () {
  const CACHE_KEY = "compra-clara-price-search-v1";
  const ENDPOINT_KEY = "compra-clara-price-search-endpoint";

  const PRICE_SOURCES = [
    {
      id: "confianca-marilia",
      name: "Confiança Marília",
      storeUrl: "https://www.confianca.com.br/marilia",
      offersUrl: "https://www.clienteconfianca.com.br/tabloide-confianca/marilia",
      searchHint: "Confiança Marília supermercado"
    },
    {
      id: "pao-de-acucar",
      name: "Pão de Açúcar",
      storeUrl: "https://www.paodeacucar.com/",
      offersUrl: "https://www.paodeacucar.com/",
      searchHint: "Pão de Açúcar supermercado online"
    }
  ];

  const PRICE_SOURCE = {
    id: "multi-market",
    name: "Confiança Marília + Pão de Açúcar",
    storeUrl: PRICE_SOURCES[0].storeUrl,
    offersUrl: PRICE_SOURCES[0].offersUrl,
    searchEndpoint: "/api/market-prices/search",
    updatedAt: "2026-05-22T12:00:00.000Z",
    note: "A estimativa usa busca web por palavras-chave no Confiança e no Pão de Açúcar quando o endpoint online está conectado."
  };

  const catalog = [
    { name: "Arroz tipo 1", aliases: ["arroz", "arroz tipo 1"], categoryId: "alimentos", unit: "kg", unitPrice: 5.58, display: "R$ 27,90 pacote 5kg" },
    { name: "Feijão carioca", aliases: ["feijao", "feijão", "feijao carioca"], categoryId: "alimentos", unit: "kg", unitPrice: 8.99 },
    { name: "Macarrão", aliases: ["macarrao", "macarrão"], categoryId: "alimentos", unit: "un", unitPrice: 4.49 },
    { name: "Café 500g", aliases: ["cafe", "café"], categoryId: "alimentos", unit: "un", unitPrice: 17.99 },
    { name: "Açúcar refinado", aliases: ["acucar", "açúcar"], categoryId: "alimentos", unit: "kg", unitPrice: 4.79 },
    { name: "Óleo de soja", aliases: ["oleo", "óleo"], categoryId: "alimentos", unit: "un", unitPrice: 7.49 },
    { name: "Leite integral", aliases: ["leite", "leite integral"], categoryId: "frios", unit: "un", unitPrice: 5.79 },
    { name: "Queijo mussarela", aliases: ["queijo", "mussarela"], categoryId: "frios", unit: "kg", unitPrice: 44.9 },
    { name: "Iogurte", aliases: ["iogurte"], categoryId: "frios", unit: "un", unitPrice: 4.29 },
    { name: "Refrigerante cola", aliases: ["refrigerante", "coca", "cola"], categoryId: "bebidas", unit: "un", unitPrice: 8.49 },
    { name: "Água mineral", aliases: ["agua", "água", "agua mineral"], categoryId: "bebidas", unit: "un", unitPrice: 2.99 },
    { name: "Suco 1L", aliases: ["suco"], categoryId: "bebidas", unit: "un", unitPrice: 6.99 },
    { name: "Detergente neutro", aliases: ["detergente"], categoryId: "limpeza", unit: "un", unitPrice: 2.59 },
    { name: "Sabão em pó", aliases: ["sabao", "sabão", "sabao em po"], categoryId: "limpeza", unit: "un", unitPrice: 15.9 },
    { name: "Desinfetante", aliases: ["desinfetante"], categoryId: "limpeza", unit: "un", unitPrice: 6.49 },
    { name: "Amaciante", aliases: ["amaciante"], categoryId: "limpeza", unit: "un", unitPrice: 12.9 },
    { name: "Shampoo", aliases: ["shampoo"], categoryId: "higiene", unit: "un", unitPrice: 18.9 },
    { name: "Sabonete", aliases: ["sabonete"], categoryId: "higiene", unit: "un", unitPrice: 2.99 },
    { name: "Creme dental", aliases: ["pasta", "pasta de dente", "creme dental"], categoryId: "higiene", unit: "un", unitPrice: 6.49 },
    { name: "Papel higiênico", aliases: ["papel higienico", "papel higiênico"], categoryId: "higiene", unit: "un", unitPrice: 19.9 },
    { name: "Alcatra", aliases: ["alcatra"], categoryId: "carnes", unit: "kg", unitPrice: 49.9 },
    { name: "Frango", aliases: ["frango"], categoryId: "carnes", unit: "kg", unitPrice: 16.99 },
    { name: "Carne moída", aliases: ["carne", "carne moida", "carne moída", "patinho"], categoryId: "carnes", unit: "kg", unitPrice: 39.9 },
    { name: "Banana prata", aliases: ["banana", "banana prata"], categoryId: "hortifruti", unit: "kg", unitPrice: 6.49 },
    { name: "Maçã gala", aliases: ["maca", "maçã", "maçã gala", "maca gala"], categoryId: "hortifruti", unit: "kg", unitPrice: 9.99 },
    { name: "Tomate", aliases: ["tomate"], categoryId: "hortifruti", unit: "kg", unitPrice: 7.49 },
    { name: "Alface", aliases: ["alface"], categoryId: "hortifruti", unit: "un", unitPrice: 3.99 },
    { name: "Cebola", aliases: ["cebola"], categoryId: "hortifruti", unit: "kg", unitPrice: 5.29 },
    { name: "Batata", aliases: ["batata"], categoryId: "hortifruti", unit: "kg", unitPrice: 5.99 },
    { name: "Cenoura", aliases: ["cenoura"], categoryId: "hortifruti", unit: "kg", unitPrice: 4.99 },
    { name: "Pão de alho", aliases: ["pao de alho", "pão de alho"], categoryId: "alimentos", unit: "un", unitPrice: 7.99 }
  ];

  const stopWords = new Set([
    "de", "da", "do", "das", "dos", "para", "com", "sem", "tipo", "produto",
    "un", "kg", "g", "l", "ml", "cx", "pct", "pacote", "unidade", "comprar"
  ]);

  function normalize(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\w\s]/g, " ")
      .replace(/\s+/g, " ");
  }

  function itemKey(item) {
    return `${normalize(item.name)}|${normalize(item.unit)}|${item.categoryId || "outros"}`;
  }

  function tokens(value) {
    return normalize(value)
      .split(" ")
      .filter((token) => token.length > 2 && !stopWords.has(token));
  }

  function getCategoryName(categoryId) {
    const db = window.CompraClaraDB;
    const category = db.categories.find((entry) => entry.id === categoryId);
    return category ? category.name : "Outros";
  }

  function sameUnitQuantity(quantity, fromUnit, toUnit) {
    const q = Number(quantity || 0);
    const from = normalize(fromUnit || "un");
    const to = normalize(toUnit || "un");

    if (from === to) return q;
    if (from === "g" && to === "kg") return q / 1000;
    if (from === "kg" && to === "g") return q * 1000;
    if (from === "ml" && to === "l") return q / 1000;
    if (from === "l" && to === "ml") return q * 1000;
    return q;
  }

  function unitsCompatible(itemUnit, candidateUnit) {
    const item = normalize(itemUnit || "un");
    const candidate = normalize(candidateUnit || "un");
    if (item === candidate) return true;
    return (item === "g" && candidate === "kg")
      || (item === "kg" && candidate === "g")
      || (item === "ml" && candidate === "l")
      || (item === "l" && candidate === "ml")
      || (item === "un" && ["unidade", "un"].includes(candidate));
  }

  function parsePrice(value) {
    if (typeof value === "number") return value;
    const text = String(value || "");
    const match = text.match(/(?:R\$\s*)?(\d{1,4}(?:[\.,]\d{2}))/i);
    if (!match) return 0;
    return Number(match[1].replace(".", "").replace(",", "."));
  }

  function inferCandidateCategory(text) {
    const normalized = normalize(text);
    const db = window.CompraClaraDB;
    const hits = new Map();

    Object.entries(db.productDictionary).forEach(([word, categoryId]) => {
      if (normalized.includes(normalize(word))) {
        hits.set(categoryId, (hits.get(categoryId) || 0) + 1);
      }
    });

    return Array.from(hits.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
  }

  function buildSearchKeywords(item) {
    const category = getCategoryName(item.categoryId);
    const cleanName = normalize(item.name);
    const displayName = item.name;
    const unit = item.unit || "un";

    return PRICE_SOURCES.flatMap((source) => {
      const host = new URL(source.storeUrl).hostname.replace(/^www\./, "");
      return [
        `${displayName} ${unit} preço ${source.searchHint}`,
        `"${displayName}" ${source.searchHint} preço`,
        `site:${host} ${cleanName} preço`,
        `site:${host} ${cleanName} ${category} oferta`
      ];
    });
  }

  function candidateFromCatalog(entry) {
    return {
      title: `${entry.name} - ${PRICE_SOURCES[0].name}`,
      snippet: entry.display || `${entry.name} ${entry.unitPrice.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}`,
      url: PRICE_SOURCES[0].offersUrl,
      name: entry.name,
      categoryId: entry.categoryId,
      unit: entry.unit,
      unitPrice: entry.unitPrice,
      source: "reference",
      sourceId: PRICE_SOURCES[0].id,
      sourceName: PRICE_SOURCES[0].name
    };
  }

  function trustedSourceScore(candidate) {
    const text = normalize(`${candidate.url || ""} ${candidate.source || ""} ${candidate.sourceName || ""} ${candidate.title || ""}`);
    const trusted = PRICE_SOURCES.some((source) => {
      const host = normalize(new URL(source.storeUrl).hostname.replace(/^www\./, ""));
      return text.includes(host) || text.includes(normalize(source.name)) || text.includes(normalize(source.searchHint));
    });
    return trusted ? 0.12 : 0;
  }

  function scoreCandidate(item, candidate) {
    const itemTokens = tokens(item.name);
    const candidateText = `${candidate.name || ""} ${candidate.title || ""} ${candidate.snippet || ""}`;
    const candidateTokens = new Set(tokens(candidateText));
    const tokenHits = itemTokens.filter((token) => candidateTokens.has(token)).length;
    const tokenScore = itemTokens.length ? tokenHits / itemTokens.length : 0;
    const candidateCategory = candidate.categoryId || inferCandidateCategory(candidateText);
    const categoryScore = !item.categoryId || !candidateCategory
      ? 0.12
      : candidateCategory === item.categoryId ? 0.2 : -0.35;
    const unitPrice = Number(candidate.unitPrice || parsePrice(candidate.price || candidate.snippet || candidate.title));
    const unitScore = unitsCompatible(item.unit, candidate.unit) ? 0.18 : -0.25;
    const storeScore = trustedSourceScore(candidate);
    const priceScore = unitPrice > 0 ? 0.12 : -0.3;
    const score = Math.max(0, Math.min(1, (tokenScore * 0.38) + categoryScore + unitScore + storeScore + priceScore));

    return {
      ...candidate,
      unitPrice,
      categoryId: candidateCategory || candidate.categoryId || item.categoryId,
      compatibility: score,
      accepted: score >= 0.72 && unitPrice > 0,
      rejectionReason: score < 0.72
        ? "Nome, unidade ou categoria não bateram com segurança."
        : unitPrice > 0 ? "" : "Preço não encontrado."
    };
  }

  function bestCompatibleCandidate(item, candidates) {
    return candidates
      .map((candidate) => scoreCandidate(item, candidate))
      .filter((candidate) => candidate.accepted)
      .sort((a, b) => b.compatibility - a.compatibility)[0] || null;
  }

  function matchCatalogItem(item) {
    const candidates = catalog.map(candidateFromCatalog);
    return bestCompatibleCandidate(item, candidates);
  }

  function categoryAverage(categoryId, unit) {
    const normalizedUnit = normalize(unit || "");
    const sameUnit = catalog.filter((entry) => entry.categoryId === categoryId && normalize(entry.unit) === normalizedUnit);
    const categoryItems = sameUnit.length ? sameUnit : catalog.filter((entry) => entry.categoryId === categoryId);
    if (!categoryItems.length) return null;
    const total = categoryItems.reduce((sum, entry) => sum + entry.unitPrice, 0);
    return total / categoryItems.length;
  }

  function loadSearchCache() {
    try {
      return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveSearchCache(cache) {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  }

  function configuredEndpoint() {
    return localStorage.getItem(ENDPOINT_KEY) || PRICE_SOURCE.searchEndpoint;
  }

  async function searchItemOnline(item) {
    const endpoint = configuredEndpoint();
    const keywords = buildSearchKeywords(item);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceId: PRICE_SOURCE.id,
          sources: PRICE_SOURCES,
          storeUrl: PRICE_SOURCE.storeUrl,
          offersUrl: PRICE_SOURCE.offersUrl,
          keywords,
          item: {
            name: item.name,
            quantity: Number(item.quantity || 0),
            unit: item.unit,
            categoryId: item.categoryId
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Busca indisponível (${response.status})`);
      }

      const payload = await response.json();
      const candidates = Array.isArray(payload.candidates) ? payload.candidates : [];
      const best = bestCompatibleCandidate(item, candidates);
      const rejected = candidates
        .map((candidate) => scoreCandidate(item, candidate))
        .filter((candidate) => !candidate.accepted)
        .slice(0, 4);

      return {
        status: best ? "matched" : "no-compatible-result",
        keywords,
        best,
        rejected,
        searchedAt: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: "search-unavailable",
        keywords,
        best: null,
        rejected: [],
        error: error.message,
        searchedAt: new Date().toISOString()
      };
    }
  }

  async function refreshOnlinePrices(list) {
    const cache = loadSearchCache();
    const result = {
      status: "done",
      searched: 0,
      matched: 0,
      unavailable: 0,
      updatedAt: new Date().toISOString()
    };

    for (const item of list.items) {
      const itemResult = await searchItemOnline(item);
      cache[itemKey(item)] = itemResult;
      result.searched += 1;
      if (itemResult.status === "matched") result.matched += 1;
      if (itemResult.status === "search-unavailable") result.unavailable += 1;
    }

    saveSearchCache(cache);
    result.status = result.unavailable === result.searched
      ? "unavailable"
      : result.matched ? "matched" : "no-compatible-result";
    return result;
  }

  function onlineResultFor(item) {
    return loadSearchCache()[itemKey(item)] || null;
  }

  function estimateItem(item) {
    const onlineResult = onlineResultFor(item);
    const online = onlineResult && onlineResult.best;
    const fallback = online ? null : matchCatalogItem(item);
    const userPrice = Number(item.price || 0);
    const candidate = online || fallback;
    let unitPrice = 0;
    let matchedName = "";
    let source = "";
    let confidence = 0.5;
    let sourceLabel = "";
    let priceUnit = item.unit;
    let compatibility = 0;

    if (candidate) {
      unitPrice = Number(candidate.unitPrice || 0);
      matchedName = candidate.name || candidate.title || item.name;
      source = online ? "web-keyword" : "reference";
      sourceLabel = online
        ? `Busca web ${candidate.sourceName || ""}: ${candidate.title || candidate.name}`.trim()
        : candidate.snippet || `${PRICE_SOURCE.name}: ${matchedName}`;
      confidence = online ? Math.min(0.96, candidate.compatibility) : Math.min(0.84, candidate.compatibility);
      priceUnit = candidate.unit || item.unit;
      compatibility = candidate.compatibility;
    } else {
      const average = categoryAverage(item.categoryId, item.unit);
      if (average) {
        unitPrice = userPrice ? (average * 0.7) + (userPrice * 0.3) : average;
        matchedName = getCategoryName(item.categoryId);
        source = "category-fallback";
        sourceLabel = `Sem resultado compatível na busca. Média local da categoria ${matchedName}.`;
        confidence = userPrice ? 0.58 : 0.48;
      } else if (userPrice) {
        unitPrice = userPrice;
        matchedName = "Preço informado";
        source = "user";
        sourceLabel = "Preço digitado pelo usuário.";
        confidence = 0.46;
      }
    }

    const quantity = sameUnitQuantity(item.quantity, item.unit, priceUnit);
    const subtotal = quantity * unitPrice;
    const variance = 0.08 + ((1 - confidence) * 0.28);

    return {
      itemId: item.id,
      name: item.name,
      categoryId: item.categoryId,
      quantity: Number(item.quantity || 0),
      unit: item.unit,
      matchedName,
      unitPrice,
      subtotal,
      low: subtotal * (1 - variance),
      high: subtotal * (1 + variance),
      confidence,
      source,
      sourceLabel,
      priceUnit,
      compatibility,
      keywords: onlineResult ? onlineResult.keywords : buildSearchKeywords(item),
      searchStatus: onlineResult ? onlineResult.status : "not-searched",
      rejected: onlineResult ? onlineResult.rejected : []
    };
  }

  function estimateList(list) {
    const items = list.items.map(estimateItem);
    const estimated = items.reduce((sum, item) => sum + item.subtotal, 0);
    const low = items.reduce((sum, item) => sum + item.low, 0);
    const high = items.reduce((sum, item) => sum + item.high, 0);
    const confidence = items.length
      ? items.reduce((sum, item) => sum + item.confidence, 0) / items.length
      : 0;
    const directMatches = items.filter((item) => item.source === "web-keyword").length;
    const compatibleMatches = items.filter((item) => ["web-keyword", "reference"].includes(item.source)).length;
    const notSearched = items.filter((item) => item.searchStatus === "not-searched").length;
    const unavailable = items.filter((item) => item.searchStatus === "search-unavailable").length;

    return {
      source: PRICE_SOURCE,
      sources: PRICE_SOURCES,
      items,
      estimated,
      low,
      high,
      confidence,
      directMatches,
      compatibleMatches,
      totalItems: items.length,
      notSearched,
      unavailable,
      updatedAt: PRICE_SOURCE.updatedAt
    };
  }

  function estimateSavingsAgainstUserPrice(list) {
    const estimate = estimateList(list);
    const userTotal = list.items.reduce((sum, item) => sum + (Number(item.quantity || 0) * Number(item.price || 0)), 0);
    const difference = userTotal - estimate.estimated;

    return {
      ...estimate,
      userTotal,
      difference,
      label: difference > 0
        ? "A lista pode ficar mais barata no Confiança Marília."
        : difference < 0
          ? "Sua estimativa está abaixo da referência segura encontrada."
          : "Sua estimativa está alinhada com a referência."
    };
  }

  window.CompraClaraPriceAI = {
    source: PRICE_SOURCE,
    sources: PRICE_SOURCES,
    catalog,
    buildSearchKeywords,
    scoreCandidate,
    refreshOnlinePrices,
    estimateItem,
    estimateList,
    estimateSavingsAgainstUserPrice
  };
})();
