import { useEffect } from "react";

const SITE = "StayAweigh";
const DEFAULT_DESCRIPTION = "Book hotels across India with clear prices, GST included at checkout, and free cancellation on most stays.";

const setMeta = (selector: string, attr: "name" | "property", key: string, content: string) => {
  let tag = document.head.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.content = content;
};

/**
 * Sets the tab title, description and share-preview tags for the current page.
 * Pass undefined while data is loading to keep the previous values.
 */
export function usePageMeta(title?: string, description?: string, image?: string) {
  useEffect(() => {
    if (title === undefined) return;
    const fullTitle = title ? `${title} | ${SITE}` : `${SITE} - Find your perfect hotel`;
    const text = (description || DEFAULT_DESCRIPTION).replace(/\s+/g, " ").trim().slice(0, 160);
    document.title = fullTitle;
    setMeta('meta[name="description"]', "name", "description", text);
    setMeta('meta[property="og:title"]', "property", "og:title", fullTitle);
    setMeta('meta[property="og:description"]', "property", "og:description", text);
    setMeta('meta[property="og:url"]', "property", "og:url", window.location.href.split("#")[0]);
    if (image) setMeta('meta[property="og:image"]', "property", "og:image", image);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.origin + window.location.pathname;
  }, [title, description, image]);
}
