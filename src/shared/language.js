// Va dentro del <head>, antes de pintar. Cada idioma tiene sus direcciones, así
// que al retroceder se llega a la página en el idioma de antes: si ya se eligió
// otro, se cambia por la misma página en ese idioma.
(() => {
  const root = document.documentElement;

  function follow() {
    let chosen;
    // Con el almacenamiento bloqueado, manda el idioma de la dirección.
    try {
      chosen = JSON.parse(localStorage.getItem('makits-language'));
    } catch {}
    if (!chosen || chosen === root.lang) return;
    const same = [...document.querySelectorAll('link[rel=alternate]')].find((link) => link.hreflang === chosen);
    // replace: no suma un paso al historial, así retroceder sigue funcionando.
    if (same) location.replace(same.href);
  }

  addEventListener('pageshow', (event) => event.persisted && follow()); // se volvió atrás
  follow();
})();
