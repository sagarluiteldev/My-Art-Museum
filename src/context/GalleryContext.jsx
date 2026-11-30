import { createContext, useContext, useEffect, useState } from 'react';

const GalleryContext = createContext(null);

const STORAGE_KEY = 'sagar-gallery-state-v1';

function loadInitialState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // Ignore storage read errors in restricted contexts
  }
  return {};
}

export function GalleryProvider({ children }) {
  const [persisted] = useState(loadInitialState);
  const [theme, setTheme] = useState(() => {
    if (persisted.theme === 'light' || persisted.theme === 'dark') {
      return persisted.theme;
    }
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  });
  const [currency, setCurrency] = useState(persisted.currency || 'USD');
  const [bag, setBag] = useState(() => (Array.isArray(persisted.bag) ? persisted.bag : []));
  const [savedSlugs, setSavedSlugs] = useState(() =>
    Array.isArray(persisted.savedSlugs) ? persisted.savedSlugs : [],
  );
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSavedOpen, setIsSavedOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#000000' : '#f2f2f0');
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ theme, currency, bag, savedSlugs }),
      );
    } catch {
      // Ignore storage write errors
    }
  }, [theme, currency, bag, savedSlugs]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const addToBag = (item) => {
    setBag((prev) => {
      const existingIdx = prev.findIndex(
        (entry) =>
          entry.slug === item.slug &&
          entry.paper === item.paper &&
          entry.size === item.size &&
          entry.signature === item.signature &&
          entry.frame === item.frame &&
          entry.frameColour === item.frameColour,
      );

      if (existingIdx >= 0) {
        return prev.map((entry, idx) =>
          idx === existingIdx ? { ...entry, quantity: entry.quantity + item.quantity } : entry,
        );
      }
      return [...prev, { ...item, id: `${item.slug}-${Date.now()}-${Math.random()}` }];
    });
    setIsBagOpen(true);
  };

  const updateBagQty = (id, delta) => {
    setBag((prev) =>
      prev
        .map((entry) => (entry.id === id ? { ...entry, quantity: entry.quantity + delta } : entry))
        .filter((entry) => entry.quantity > 0),
    );
  };

  const removeFromBag = (id) => {
    setBag((prev) => prev.filter((entry) => entry.id !== id));
  };

  const clearBag = () => setBag([]);

  const toggleSaved = (slug) => {
    setSavedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
    );
  };

  const isSaved = (slug) => savedSlugs.includes(slug);

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const bagSubtotalUsd = bag.reduce((sum, item) => sum + item.unitPriceUsd * item.quantity, 0);

  return (
    <GalleryContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        currency,
        setCurrency,
        bag,
        bagCount,
        bagSubtotalUsd,
        addToBag,
        updateBagQty,
        removeFromBag,
        clearBag,
        isBagOpen,
        setIsBagOpen,
        isSearchOpen,
        setIsSearchOpen,
        savedSlugs,
        toggleSaved,
        isSaved,
        isSavedOpen,
        setIsSavedOpen,
      }}
    >
      {children}
    </GalleryContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGallery() {
  const ctx = useContext(GalleryContext);
  if (!ctx) {
    throw new Error('useGallery must be used inside GalleryProvider');
  }
  return ctx;
}
