/**
 * Property, area, category and article pages are made by the server
 * (public/api/site.php). Their HTML is kept here before React takes over, so
 * there is one version of each page and not two.
 */
let kept: { path: string; html: string } | null = null;

/** The address this document was made for. */
let openedAt = "";

export const keepServerPage = (root: HTMLElement) => {
  openedAt =
    (window as unknown as { jxPath?: string }).jxPath ??
    window.location.pathname;
  const page = root.querySelector("[data-server-page]");
  if (page) kept = { path: openedAt, html: page.innerHTML };
};

export const serverPage = (path: string): string | null =>
  kept?.path === path ? kept.html : null;

export const isFirstPage = (path: string): boolean => path === openedAt;
