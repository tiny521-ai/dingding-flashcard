let onUpdateCallback: (() => void) | null = null;

export function onSWUpdate(cb: () => void) {
  onUpdateCallback = cb;
}

export function registerSW() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  navigator.serviceWorker.register("/sw.js").then(
    (reg) => {
      if (reg.waiting) {
        onUpdateCallback?.();
      }
      reg.addEventListener("updatefound", () => {
        const worker = reg.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) {
            onUpdateCallback?.();
          }
        });
      });
    },
    () => { /* SW not supported */ }
  );

  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}
