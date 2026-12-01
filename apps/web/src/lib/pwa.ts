import { checkForServiceWorkerUpdate } from "@flofy/pwa-kit";
import { registerSW } from "virtual:pwa-register";

let swRegistration: ServiceWorkerRegistration | undefined;

export const updateSW = registerSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    swRegistration = registration;
  },
  onNeedRefresh() {
    window.dispatchEvent(new Event("duality:pwa-update"));
  },
});

export type UpdateCheckStatus = "available" | "none" | "unsupported" | "error";

export async function checkForUpdates(): Promise<UpdateCheckStatus> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return "unsupported";
  }

  try {
    const registration =
      swRegistration ?? (await navigator.serviceWorker.getRegistration());
    const result = await checkForServiceWorkerUpdate(registration);

    if (result.status === "available") {
      window.dispatchEvent(new Event("duality:pwa-update"));
      return "available";
    }
    if (result.status === "none") return "none";
    if (result.status === "unsupported") return "unsupported";
    return "error";
  } catch {
    return "error";
  }
}

/**
 * Recovery path for clients stuck on an obsolete app shell:
 * unregister this app's worker, remove only cache entries under its base path,
 * then reload the document with a cache-busting query parameter.
 * Local storage and IndexedDB (including game progress) are left untouched.
 */
export async function forceRefreshApp(): Promise<void> {
  const appBasePath = new URL(import.meta.env.BASE_URL, window.location.origin)
    .pathname;
  const isAppUrl = (value: string) => {
    const url = new URL(value);
    return (
      url.origin === window.location.origin &&
      url.pathname.startsWith(appBasePath)
    );
  };

  if ("serviceWorker" in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations
        .filter((registration) => {
          const scopePath = new URL(registration.scope).pathname;
          return scopePath === appBasePath;
        })
        .map((registration) => registration.unregister()),
    );
  }

  if ("caches" in window) {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames.map(async (cacheName) => {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        await Promise.all(
          requests
            .filter((request) => isAppUrl(request.url))
            .map((request) => cache.delete(request)),
        );
        if ((await cache.keys()).length === 0) await caches.delete(cacheName);
      }),
    );
  }

  const refreshUrl = new URL(window.location.href);
  refreshUrl.searchParams.set("__force_refresh", String(Date.now()));
  window.location.replace(refreshUrl.toString());
}
