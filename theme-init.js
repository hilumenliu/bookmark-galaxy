(() => {
  try {
    if (localStorage.getItem('bg_theme') === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch {
    // Ignore storage access errors during early theme initialization.
  }
})();
