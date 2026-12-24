const NAV_EVENT = "xdu-food-navigate";

export function getAppPath() {
  const base = import.meta.env.BASE_URL || "/";
  const pathname = window.location.pathname;
  if (base !== "/" && pathname.startsWith(base)) {
    return `/${pathname.slice(base.length)}`;
  }
  return pathname;
}

export function navigateTo(targetPath: string) {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
  const cleanTarget = targetPath.startsWith("/") ? targetPath : `/${targetPath}`;
  const fullPath = `${base}${cleanTarget}` || "/";
  window.history.pushState({}, "", fullPath);
  window.dispatchEvent(new Event(NAV_EVENT));
}

export function subscribeNavigation(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener(NAV_EVENT, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(NAV_EVENT, listener);
  };
}
