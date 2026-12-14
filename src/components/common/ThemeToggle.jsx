import { useEffect, useState } from "react";
import "@/components/styles/ThemeToggle.css";

const STORAGE_KEY = "campus-connect-theme";

export default function ThemeToggle() {
  const [theme, setTheme] = useState(
    () =>
      localStorage.getItem(STORAGE_KEY) === "emerald"
        ? "emerald"
        : "black-gold",
  );
  const isEmerald = theme === "emerald";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((currentTheme) =>
      currentTheme === "emerald" ? "black-gold" : "emerald",
    );
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={`Switch to ${isEmerald ? "black and gold" : "emerald and silver"} theme`}
      title={`Switch to ${isEmerald ? "black and gold" : "emerald and silver"} theme`}
    >
      {isEmerald ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.2 15.1A8.6 8.6 0 0 1 8.9 3.8 8.8 8.8 0 1 0 20.2 15.1Z" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        </svg>
      )}
    </button>
  );
}
