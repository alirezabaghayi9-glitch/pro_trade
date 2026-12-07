
"use strict";

/* Pro_trade - PWA Application Setup */

(function () {
  // بررسی پشتیبانی مرورگر از Service Worker
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
      try {
        await navigator.serviceWorker.register("./sw.js", {
          scope: "./"
        });
        console.info("Pro_trade: Service Worker registered.");
      } catch (error) {
        console.error("Pro_trade: Service Worker registration failed.", error);
      }
    });
  }

  // مدیریت پیشنهاد نصب برنامه
  let installPrompt = null;

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    window.dispatchEvent(new Event("protrade-install-available"));
  });

  window.proTradeInstall = async function () {
    if (!installPrompt) {
      return false;
    }

    installPrompt.prompt();

    const result = await installPrompt.userChoice;
    installPrompt = null;

    return result.outcome === "accepted";
  };

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    console.info("Pro_trade installed successfully.");
  });

})();
