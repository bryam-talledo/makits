type Reply<Out> = { value: Out } | { failed: true };

/**
 * Un trabajo pesado que se hace en un worker para no congelar la página. De uno en uno: `here` es el
 * mismo trabajo sin worker, por si el navegador no puede o el worker no llegó a descargarse.
 */
export function workerTask<In, Out>(create: () => Worker, here: (input: In) => Out | Promise<Out>, supported = () => true) {
  let worker: Worker | null = null;
  let broken = false;
  /** Hacer en la página lo que el worker tenía a medias. */
  let instead = () => {};
  let queue: Promise<unknown> = Promise.resolve();

  /** Lo descarga antes de necesitarlo: así también funciona si después se corta la conexión. */
  function prepare() {
    if (worker || broken || !supported()) return;
    worker = create();
    // Puede no llegar a cargar antes de que se le pida nada.
    worker.onerror = () => {
      broken = true;
      worker?.terminate();
      worker = null;
      instead();
    };
  }

  function ask(input: In): Promise<Out> {
    prepare();
    const current = worker;
    if (!current) return Promise.resolve(input).then(here);
    return new Promise((resolve, reject) => {
      instead = () => void Promise.resolve(input).then(here).then(resolve, reject);
      current.onmessage = ({ data }: MessageEvent<Reply<Out>>) => {
        if ('value' in data) resolve(data.value);
        else instead();
        instead = () => {}; // No retiene en memoria lo que ya se hizo.
      };
      current.postMessage(input);
    });
  }

  return {
    prepare,
    /** Falla si `signal` se cancela antes de que le toque: lo que ya nadie espera no se hace. */
    run(input: In, signal?: AbortSignal): Promise<Out> {
      const turn = queue.then(() => {
        signal?.throwIfAborted();
        return ask(input);
      });
      queue = turn.catch(() => {});
      return turn;
    },
  };
}

/** La otra mitad, dentro del worker. */
export function answer<In, Out>(work: (input: In) => Out | Promise<Out>, transfer: (value: Out) => Transferable[] = () => []) {
  self.onmessage = async ({ data }: MessageEvent<In>) => {
    try {
      const value = await work(data);
      self.postMessage({ value }, { transfer: transfer(value) });
    } catch {
      self.postMessage({ failed: true });
    }
  };
}

/** Safari dibuja dentro de un worker desde la versión 16.4. */
export const canDrawInWorker = () => typeof OffscreenCanvas !== 'undefined';
