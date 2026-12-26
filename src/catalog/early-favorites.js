// Va justo después de la portada: pone los favoritos antes de pintar, sin esperar al código de Home.tsx.
// Si llegaran más tarde, empujarían el listado mientras alguien lo mira. Son copias de sus tarjetas, con sus
// enlaces; Home.tsx las cambia por las suyas, y mientras tanto la altura queda fija.
(() => {
  document.documentElement.classList.remove('favorites-coming');
  const spot = document.querySelector('.favorites-spot');
  // Si la página llegó a trozos, Home.tsx pudo adelantarse: ya están los de verdad.
  if (spot.dataset.loaded) return;
  let ids;
  // Con el almacenamiento bloqueado o un dato roto, no hay favoritos que mostrar.
  try {
    ids = JSON.parse(localStorage.getItem('makits-favorites'));
  } catch {}
  if (!Array.isArray(ids)) return;
  const listed = [...document.querySelectorAll('.tools [data-card]')];
  // Lo guardado puede nombrar una herramienta que ya no existe.
  const cards = [...new Set(ids)].flatMap((id) => listed.find((card) => card.dataset.card === id) ?? []);
  if (!cards.length) return;

  const title = document.createElement('h2');
  title.id = 'favorites-title';
  title.textContent = spot.dataset.title;
  const list = document.createElement('ul');
  list.className = 'catalog';
  for (const card of cards) {
    const copy = card.cloneNode(true);
    copy.querySelector('.star').dataset.favorite = 'true';
    list.append(copy);
  }
  const section = document.createElement('section');
  section.className = 'tools-favorites';
  section.setAttribute('aria-labelledby', title.id);
  section.append(title, list);
  spot.append(section);
  spot.style.minHeight = `${spot.offsetHeight}px`;
})();
