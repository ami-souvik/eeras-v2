"use client";

import { useEffect, useRef } from "react";

export function StarOverlay() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = containerRef.current;
    if (!overlay) return;

    const stars = Array.from(
      overlay.querySelectorAll<HTMLImageElement>(".floating-star")
    );
    let cancelled = false;
    const timeouts: number[] = [];

    function getStarSize() {
      const vw = window.innerWidth;
      if (vw >= 1680) return 24;
      if (vw >= 1024) return 16;
      if (vw >= 768) return 20;
      return 16;
    }

    function placeStar(star: HTMLImageElement) {
      const width = Math.max(0, window.innerWidth - 64);
      const height = Math.max(0, window.innerHeight - 64);
      const size = getStarSize();
      const x = 12 + Math.random() * width;
      const y = 12 + Math.random() * height;

      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.transform = `translate(${x}px, ${y}px)`;
    }

    function animateStar(star: HTMLImageElement) {
      if (cancelled) return;
      placeStar(star);

      const fadeIn = 1200 + Math.random() * 700;
      const hold = 300 + Math.random() * 700;
      const fadeOut = 1200 + Math.random() * 700;
      const total = fadeIn + hold + fadeOut;

      const anim = star.animate(
        [
          { opacity: 0 },
          { opacity: 1, offset: fadeIn / total },
          { opacity: 1, offset: (fadeIn + hold) / total },
          { opacity: 0 },
        ],
        {
          duration: total,
          easing: "ease-in-out",
          fill: "forwards",
        }
      );

      anim.finished
        .catch(() => {})
        .finally(() => {
          if (cancelled) return;
          const id = window.setTimeout(
            () => animateStar(star),
            200 + Math.random() * 900
          );
          timeouts.push(id);
        });
    }

    stars.forEach((star, index) => {
      const id = window.setTimeout(() => animateStar(star), index * 500);
      timeouts.push(id);
    });

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <div id="zg-star-overlay" ref={containerRef} aria-hidden="true">
      <img
        className="floating-star"
        src="/sites/zeyraglow/media/star.png"
        alt=""
      />
      <img
        className="floating-star"
        src="/sites/zeyraglow/media/star.png"
        alt=""
      />
      <img
        className="floating-star"
        src="/sites/zeyraglow/media/star.png"
        alt=""
      />
      <img
        className="floating-star"
        src="/sites/zeyraglow/media/star.png"
        alt=""
      />
    </div>
  );
}
