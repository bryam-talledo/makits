// Un latido desde un worker: en una pestaña oculta, los de la página llegan a ir de minuto en minuto.
setInterval(() => postMessage(null), 250);
