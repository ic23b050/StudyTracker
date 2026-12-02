import { useEffect, useRef, useState } from "react";

export function useInViewOnce() {
  const ref = useRef(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const node = ref.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!node || reduced.matches || typeof window.IntersectionObserver !== "function") return;

    let observer;
    try {
      observer = new window.IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setEntered(true);
      }, { threshold: 0.12 });
      observer.observe(node);
    } catch {
      observer?.disconnect();
      return;
    }

    return () => observer.disconnect();
  }, []);

  return [ref, entered];
}
