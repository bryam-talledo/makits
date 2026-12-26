// Va justo después de la lista de recientes: deja a la vista tantas tarjetas vacías como herramientas se
// usaron, hasta que Recents.tsx ponga las de verdad.
(() => {
  let ids;
  // Con el almacenamiento bloqueado o un dato roto, no hay nada que esperar.
  try {
    ids = JSON.parse(localStorage.getItem('makits-recents'));
  } catch {}
  if (!Array.isArray(ids) || !ids.length) return;
  const list = document.querySelector('.recents-waiting');
  for (const card of [...list.children].slice(ids.length)) card.remove();
  list.hidden = false;
})();
