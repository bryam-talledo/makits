// Va dentro del <head>, antes de pintar: si se cargara después, la página
// parpadearía en claro. Sin elección guardada, sigue al sistema.
(() => {
  const KEY = 'makits-theme';
  // Los mismos valores que --banda en tokens.css.
  const BAR = { light: '#c9b3f7', dark: '#2c2245' };
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let choice = 'system';

  function read() {
    // Con el almacenamiento bloqueado, la elección vale solo para esta página.
    try {
      const saved = localStorage.getItem(KEY);
      choice = saved === 'light' || saved === 'dark' ? saved : 'system';
    } catch {}
    apply();
  }

  function apply() {
    const theme = choice === 'system' ? (system.matches ? 'dark' : 'light') : choice;
    root.dataset.theme = theme;
    root.dataset.themeChoice = choice;
    document.querySelector('meta[name=theme-color]').content = BAR[theme];
    document.dispatchEvent(new Event('theme-applied'));
  }

  document.addEventListener('theme-chosen', (event) => {
    choice = event.detail;
    try {
      if (choice === 'system') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, choice);
    } catch {}
    apply();
  });
  system.addEventListener('change', apply);
  addEventListener('storage', read); // se cambió en otra pestaña
  addEventListener('pageshow', (event) => event.persisted && read()); // se volvió atrás
  read();
})();
