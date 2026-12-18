function isDarkModeEnabled() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 1 : 0;
}

function applyTheme() {
    document.documentElement.dataset.theme = selectedColor === 1 ? "dark" : "light";
}
