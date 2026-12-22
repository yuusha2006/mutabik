// Modelleri sırayla dener ve gelen ilk yanıtı döndürür. Bir model hata verirse hemen,
// gecikirse `patience` kadar sonra sıradaki de başlar; geciken model yarışta kalır.
export function firstAnswer(
  models: string[],
  ask: (model: string) => Promise<string>,
  { patience, isFinal }: { patience: number; isFinal: (error: unknown) => boolean },
): Promise<string> {
  return new Promise((resolve, reject) => {
    let next = 0;
    let running = 0;
    let done = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finish = (settle: () => void) => {
      done = true;
      clearTimeout(timer);
      settle();
    };
    const start = () => {
      clearTimeout(timer);
      const model = models[next++];
      running++;
      if (next < models.length) timer = setTimeout(start, patience);
      ask(model).then(
        (text) => { if (!done) finish(() => resolve(text)); },
        (error) => {
          running--;
          if (done) return;
          if (isFinal(error)) finish(() => reject(error));
          else if (next < models.length) start();
          else if (!running) finish(() => reject(error));
        },
      );
    };
    start();
  });
}
