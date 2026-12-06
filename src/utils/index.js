import { ELEMENT_TYPE } from "../constants";

export const generateConfig = (overrides = {}) => {
  return {
    id: crypto.randomUUID(),
    ...overrides,
  };
};

export const createOverlay = () => {
  const overlay = document.createElement(ELEMENT_TYPE.DIV);
  overlay.classList.add("overlay");
  document.body.appendChild(overlay);

  return overlay;
};

export const removeOverlay = () => {
  document.querySelector(".overlay").remove();
};

export const saveToLocalStore = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const getFromLocalStore = (key) => {
  const localStoreState = localStorage.getItem(key);
  if (!localStoreState) return [];
  try {
    const state = JSON.parse(localStoreState);
    const isRecord = value => value && typeof value === 'object' && !Array.isArray(value);
    const isText = value => typeof value === 'string';
    const listIds = new Set();
    const cardIds = new Set();
    if (!Array.isArray(state) || !state.every(list => {
      if (!isRecord(list) || !isText(list.id) || !list.id || listIds.has(list.id) ||
          list.type !== 'LIST' || !isText(list.title) || !Array.isArray(list.cards)) return false;
      listIds.add(list.id);
      return list.cards.every(card => {
        if (!isRecord(card) || !isText(card.id) || !card.id || cardIds.has(card.id) ||
            card.type !== 'CARD' || !isText(card.title) || !isText(card.description)) return false;
        cardIds.add(card.id);
        return true;
      });
    })) throw new Error('Invalid saved board');
    return state;
  } catch {
    // Preserve the original entry for recovery; do not silently overwrite it on render.
    throw new Error('Saved board data is invalid. Back it up before resetting local storage.');
  }
};

