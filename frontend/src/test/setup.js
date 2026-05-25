// Полифиллы для тестовой среды (jsdom + Node).
// Node 22+ имеет собственный экспериментальный глобал localStorage (undefined),
// который перекрывает реализацию jsdom — заменяем его рабочим in-memory мок-стором.
class LocalStorageMock {
  constructor() {
    this.store = {};
  }
  clear() {
    this.store = {};
  }
  getItem(key) {
    return Object.prototype.hasOwnProperty.call(this.store, key) ? this.store[key] : null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
}

const storage = new LocalStorageMock();
Object.defineProperty(globalThis, "localStorage", { value: storage, writable: true, configurable: true });
if (typeof window !== "undefined") {
  Object.defineProperty(window, "localStorage", { value: storage, writable: true, configurable: true });
}

// jsdom не реализует matchMedia — нужен ThemeProvider при первом заходе.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}
