(function () {
  if (!("serviceWorker" in navigator)) return;
  if (!document.body.classList.contains("page-home")) return;

  const root = new URL(".", window.location.href);
  const swUrl = new URL("service-worker.js", root);

  function register() {
    navigator.serviceWorker.register(swUrl, { scope: root.href }).catch(() => {});
  }

  if (document.readyState === "complete") {
    register();
  } else {
    window.addEventListener("load", register, { once: true });
  }
})();