import React, { useState } from "react";

const STORAGE_KEY = "iso-grid-chrome-theme";

function suppressThemeTransitions() {
  const style = document.createElement("style");
  style.append(document.createTextNode("*,*::before,*::after{transition:none !important}"));
  document.head.append(style);
  void document.body.offsetHeight;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => style.remove());
  });
}

const Header: React.FC = () => {
  const [theme, setTheme] = useState<"dark" | "light">(() =>
    document.documentElement.dataset.theme === "light" ? "light" : "dark",
  );

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    suppressThemeTransitions();
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    window.localStorage.setItem(STORAGE_KEY, next);
    setTheme(next);
  };

  return (
    <div className="absolute top-0 left-0 z-20 flex items-start gap-2 p-6">
      <div className="tui-wordmark">
        <h1 className="tui-wordmark-title">ISO Grid</h1>
        <p className="tui-wordmark-meta">Isometric editor</p>
      </div>
      <button
        type="button"
        className="tui-btn tui-invert"
        onClick={toggleTheme}
        aria-label={theme === "dark" ? "Switch to light interface" : "Switch to dark interface"}
        aria-pressed={theme === "light"}
      >
        BW
      </button>
    </div>
  );
};

export default Header;
