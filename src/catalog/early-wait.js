// Va justo antes de la portada. Si la página llega a trozos, el listado se vería un momento antes que los
// favoritos y luego saltaría: con favoritos guardados, espera sin verse a que early-favorites.js los ponga.
try {
  if (JSON.parse(localStorage.getItem('makits-favorites'))?.length) document.documentElement.classList.add('favorites-coming');
} catch {}
