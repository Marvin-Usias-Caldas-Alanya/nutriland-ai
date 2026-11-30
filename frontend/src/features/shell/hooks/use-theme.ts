import { useEffect, useState } from "react";

import { readPrefersDark, resolveTheme, THEME_STORAGE_KEY, type Theme } from "../theme.ts";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") {
      return "light";
    }

    return resolveTheme(window.localStorage.getItem(THEME_STORAGE_KEY), readPrefersDark());
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  };

  return { theme, toggleTheme };
}
