import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { isFirstPage, serverPage } from "../../lib/serverPage";
import { NotFoundPage } from "./NotFoundPage";

/** Clicking a small photo shows it large. Without JavaScript it opens the photo. */
const showPhoto = (e: React.MouseEvent<HTMLDivElement>) => {
  const thumb = (e.target as Element).closest<HTMLAnchorElement>("a[data-photo]");
  const main = e.currentTarget.querySelector<HTMLImageElement>("#gal-main");
  if (!thumb || !main || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  main.src = thumb.href;
  thumb.parentElement
    ?.querySelectorAll("a")
    .forEach((a) => a.classList.toggle("on", a === thumb));
};

/** A page whose content was made by the server (public/api/site.php). */
export const ServerPage: React.FC = () => {
  const { pathname } = useLocation();
  const building = typeof window === "undefined";
  const html = building ? "@@MAIN@@" : serverPage(pathname);
  const fetchIt = html === null && !isFirstPage(pathname);

  useEffect(() => {
    if (fetchIt) window.location.reload();
  }, [fetchIt]);

  if (html === null) return fetchIt ? null : <NotFoundPage />;
  return (
    <div
      data-server-page=""
      onClick={showPhoto}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
