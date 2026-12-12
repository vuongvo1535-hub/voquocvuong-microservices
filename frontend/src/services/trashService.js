const TRASH_KEY = "vngcite_admin_trash_v1";

function readTrash() {
  try {
    const raw = localStorage.getItem(TRASH_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeTrash(items) {
  localStorage.setItem(TRASH_KEY, JSON.stringify(items));
}

export const trashService = {
  getAll: () => readTrash(),

  add: (type, item) => {
    const list = readTrash();
    const entry = {
      trashId: `${type}_${item.id}_${Date.now()}`,
      type, // "product" | "category" | "order"
      deletedAt: new Date().toISOString(),
      data: item,
    };
    writeTrash([entry, ...list]);
    return entry;
  },

  remove: (trashId) => {
    const list = readTrash().filter((x) => x.trashId !== trashId);
    writeTrash(list);
    return list;
  },

  clearAll: () => {
    writeTrash([]);
  },
};
