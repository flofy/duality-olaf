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

export type UpdateCheckStatus = "available" | "none" | "checking" | "unsupported" | "error";

export async function checkForUpdates(): Promise<UpdateCheckStatus> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return "unsupported";
  }

  try {
    const registration = swRegistration ?? (await navigator.serviceWorker.getRegistration());
    const result = await checkForServiceWorkerUpdate(registration);

    if (result.status === "available") {
      window.dispatchEvent(new Event("duality:pwa-update"));
      return "available";
    }
    if (result.status === "none") return "none";
    if (result.status === "unsupported") return "unsupported";
    if (result.status === "timeout") return "checking";
    return "error";
  } catch {
    return "error";
  }
}
