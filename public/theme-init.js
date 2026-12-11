(function () {
  try {
    var raw = window.localStorage.getItem('massbim_lab_v3');
    var parsed = raw ? JSON.parse(raw) : null;
    var mode = parsed && parsed.themeMode ? parsed.themeMode : null;
    var legacyTheme = parsed && parsed.theme ? parsed.theme : null;
    var prefersDark =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;

    var isDark = false;
    if (mode === 'dark') {
      isDark = true;
    } else if (mode === 'light') {
      isDark = false;
    } else if (!mode && (legacyTheme === 'light' || legacyTheme === 'dark')) {
      isDark = legacyTheme === 'dark';
    } else {
      isDark = prefersDark;
    }

    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      document.documentElement.classList.add('dark');
    }
  }
})();
