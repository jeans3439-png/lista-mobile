(function () {
  const CONFIG_KEY = "compra-clara-firebase-config";
  const FAMILY_KEY = "compra-clara-family-id";
  const MEMBER_KEY = "compra-clara-member-id";

  const state = {
    status: "local",
    message: "Listas privadas neste aparelho",
    enabled: false,
    familyId: localStorage.getItem(FAMILY_KEY) || "familia-silva",
    memberId: localStorage.getItem(MEMBER_KEY) || `member_${Date.now().toString(36)}`,
    unsubscribe: null,
    db: null,
    uploadTimer: null,
    listeners: new Set()
  };

  localStorage.setItem(MEMBER_KEY, state.memberId);

  function notify() {
    state.listeners.forEach((listener) => listener(getStatus()));
  }

  function getStatus() {
    return {
      status: state.status,
      message: state.message,
      enabled: state.enabled,
      familyId: state.familyId,
      memberId: state.memberId
    };
  }

  function subscribe(listener) {
    state.listeners.add(listener);
    listener(getStatus());
    return () => state.listeners.delete(listener);
  }

  function getSavedConfig() {
    try {
      return JSON.parse(localStorage.getItem(CONFIG_KEY) || "null");
    } catch {
      return null;
    }
  }

  function saveConfig(config, familyId) {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    if (familyId) {
      state.familyId = familyId;
      localStorage.setItem(FAMILY_KEY, familyId);
    }
  }

  function clearConfig() {
    localStorage.removeItem(CONFIG_KEY);
    state.enabled = false;
    state.status = "local";
    state.message = "Listas privadas neste aparelho";
    if (state.unsubscribe) state.unsubscribe();
    state.unsubscribe = null;
    notify();
  }

  function sharedListsRef() {
    return state.db
      .collection("families")
      .doc(state.familyId)
      .collection("sharedLists");
  }

  function isSharedList(list) {
    return Boolean(list && list.cloudShared);
  }

  function markShared(list) {
    return {
      ...list,
      cloudShared: true,
      updatedAt: new Date().toISOString()
    };
  }

  function mergeRemoteList(remoteList) {
    const localState = window.CompraClaraDB.loadState();
    const incoming = {
      ...remoteList,
      cloudShared: true
    };
    const index = localState.lists.findIndex((list) => list.id === incoming.id);

    if (index >= 0) {
      const current = localState.lists[index];
      if (current.updatedAt && incoming.updatedAt && current.updatedAt > incoming.updatedAt) return;
      localState.lists[index] = {
        ...current,
        ...incoming
      };
    } else {
      localState.lists.unshift(incoming);
    }

    window.CompraClaraDB.saveState(localState, { cloud: false, broadcast: true });
  }

  function removeRemoteList(listId) {
    const localState = window.CompraClaraDB.loadState();
    const list = localState.lists.find((entry) => entry.id === listId);
    if (!list || !list.cloudShared) return;
    localState.lists = localState.lists.filter((entry) => entry.id !== listId);
    window.CompraClaraDB.saveState(localState, { cloud: false, broadcast: true });
  }

  async function connect(config, familyId) {
    if (!window.firebase) {
      state.status = "offline";
      state.message = "Firebase não carregou";
      notify();
      return false;
    }

    saveConfig(config, familyId);

    try {
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(config);
      }

      if (window.firebase.auth) {
        await window.firebase.auth().signInAnonymously();
      }

      state.db = window.firebase.firestore();
      state.enabled = true;
      state.status = "online";
      state.message = "Listas compartilhadas conectadas";

      if (state.unsubscribe) state.unsubscribe();
      state.unsubscribe = sharedListsRef().onSnapshot((snapshot) => {
        snapshot.docChanges().forEach((change) => {
          const data = change.doc.data();
          if (data && data.updatedBy === state.memberId) return;

          if (change.type === "removed") {
            removeRemoteList(change.doc.id);
            return;
          }

          if (data && data.payload) {
            mergeRemoteList(data.payload);
          }
        });
      });

      notify();
      await uploadSharedLists(window.CompraClaraDB.loadState());
      return true;
    } catch (error) {
      state.enabled = false;
      state.status = "error";
      state.message = error.message || "Falha na nuvem";
      notify();
      return false;
    }
  }

  async function connectSaved() {
    const config = getSavedConfig();
    if (!config) {
      notify();
      return false;
    }

    return connect(config, state.familyId);
  }

  function scheduleUpload(payload) {
    if (!state.enabled || !state.db) return;
    window.clearTimeout(state.uploadTimer);
    state.uploadTimer = window.setTimeout(() => uploadSharedLists(payload), 550);
  }

  async function uploadList(list) {
    if (!state.enabled || !state.db || !list) return false;
    const shared = markShared(list);
    const updatedAt = new Date().toISOString();

    await sharedListsRef().doc(shared.id).set({
      payload: shared,
      listId: shared.id,
      title: shared.title,
      shareToken: shared.shareToken,
      sharedWith: shared.sharedWith || [],
      updatedAt,
      updatedBy: state.memberId,
      familyId: state.familyId
    }, { merge: true });

    state.status = "online";
    state.message = "Listas compartilhadas sincronizadas";
    notify();
    return true;
  }

  async function uploadSharedLists(payload) {
    if (!state.enabled || !state.db || !payload || !payload.lists) return false;
    const shared = payload.lists.filter(isSharedList);
    for (const list of shared) {
      await uploadList(list);
    }
    return true;
  }

  async function shareList(list) {
    if (!state.enabled || !state.db) return false;
    const localState = window.CompraClaraDB.loadState();
    const index = localState.lists.findIndex((entry) => entry.id === list.id);
    if (index >= 0) {
      localState.lists[index] = markShared(localState.lists[index]);
      window.CompraClaraDB.saveState(localState, { cloud: false, broadcast: true });
      await uploadList(localState.lists[index]);
    }
    return true;
  }

  async function unshareList(listId) {
    if (!state.enabled || !state.db) return false;
    await sharedListsRef().doc(listId).delete();
    const localState = window.CompraClaraDB.loadState();
    const index = localState.lists.findIndex((entry) => entry.id === listId);
    if (index >= 0) {
      localState.lists[index] = {
        ...localState.lists[index],
        cloudShared: false,
        sharedWith: []
      };
      window.CompraClaraDB.saveState(localState, { cloud: false, broadcast: true });
    }
    return true;
  }

  function inviteText(list) {
    const listTitle = list ? list.title : "lista compartilhada";
    return [
      "Compra Clara - convite de lista",
      `Lista: ${listTitle}`,
      `Código da família: ${state.familyId}`,
      list ? `Código da lista: ${list.shareToken}` : "",
      "Abra o app no Android ou Web, entre com o código da família e edite somente essa lista compartilhada."
    ].filter(Boolean).join("\n");
  }

  window.CompraClaraCloudSync = {
    getStatus,
    subscribe,
    connect,
    connectSaved,
    clearConfig,
    saveConfig,
    scheduleUpload,
    uploadSharedLists,
    shareList,
    unshareList,
    inviteText
  };

  window.addEventListener("load", () => {
    connectSaved();
  });
})();
