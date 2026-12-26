// Va dentro del <head>, antes de pintar. Cada idioma tiene sus direcciones, y aquí
// se decide si esta página se cambia por la misma en otro idioma:
// 1. Si la persona ya eligió uno, siempre es ese, también al retroceder.
// 2. Si nunca eligió y llega a la portada, el primero de su navegador que haya, o inglés.
// 3. En otro caso manda la dirección: un enlace abre en el idioma en que se compartió.
(() => {
  const root = document.documentElement;
  const versions = [...document.querySelectorAll('link[rel=alternate]')];

  function wanted() {
    // Con el almacenamiento bloqueado, manda el idioma de la dirección.
    try {
      const chosen = JSON.parse(localStorage.getItem('makits-language'));
      // Quien entró por un enlace en inglés y toca el logo sigue en inglés. Si lo último que vio en esta
      // pestaña estaba en otro idioma, a la portada llegó escribiendo la dirección: cuenta como recién llegado.
      const arriving = sessionStorage.getItem('makits-visited') !== root.lang;
      sessionStorage.setItem('makits-visited', root.lang);
      if (chosen) return chosen;
      // Con ?type= es un enlace compartido a un filtro, no la portada a secas.
      if (!arriving || location.pathname !== '/' || location.search.includes('type=')) return;
    } catch {
      return;
    }
    // «es-PE» o «pt-BR» cuentan como «es» y «pt». No se guarda: no es una elección.
    const languages = navigator.languages.map((item) => item.split('-')[0].toLowerCase());
    return languages.find((item) => versions.some((link) => link.hreflang === item)) ?? 'en';
  }

  function follow() {
    // La portada en español estaba en «/»: sus filtros compartidos se siguen abriendo.
    if (location.pathname === '/' && location.search.includes('tipo=')) return location.replace(`/es/${location.search}`);
    const language = wanted();
    if (!language || language === root.lang) return;
    const same = versions.find((link) => link.hreflang === language);
    // replace: no suma un paso al historial, así retroceder sigue funcionando.
    // Solo la ruta: los enlaces llevan el dominio publicado, y esto también corre en local y en las webs de prueba.
    if (same) location.replace(new URL(same.href).pathname);
  }

  addEventListener('pageshow', (event) => event.persisted && follow()); // se volvió atrás
  follow();
})();
