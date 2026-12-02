"use client";
import { useEffect } from "react";

/**
 * Animations de l’accueil : apparition au défilement, compteurs, barre de
 * progression et bouton « Candidater » flottant. Sans JavaScript, tout reste visible.
 */
export function LandingEffects() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".landing2");
    if (!root) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    root.classList.add("motion-ready");
    const countUp = (el: HTMLElement) => {
      const target = Number(el.dataset.count);
      if (!Number.isFinite(target) || reduced) {
        el.textContent = el.dataset.count || "";
        return;
      }
      const start = performance.now(),
        duration = 1400;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(target * eased));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          el.classList.add("in-view");
          el.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
          observer.unobserve(el);
        }),
      { threshold: 0.18, rootMargin: "0px 0px -40px 0px" },
    );
    root
      .querySelectorAll("[data-reveal]")
      .forEach((el) => observer.observe(el));
    const hero = root.querySelector(".l2-hero");
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty(
        "--progress",
        String(max > 0 ? window.scrollY / max : 0),
      );
      const past = hero ? hero.getBoundingClientRect().bottom < 80 : false;
      root.classList.toggle("past-hero", past);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return null;
}
