"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { STORY_FAQS } from "@/data/zeyraglow/ourStory";
import { SiteHeader } from "./SiteHeader";
import { StarOverlay } from "./StarOverlay";
import "./our-story.css";

export function OurStoryPage() {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const root = page;
    let ticking = false;
    let initialViewportWidth = window.innerWidth;
    let stableViewportHeight = Math.round(
      window.visualViewport ? window.visualViewport.height : window.innerHeight
    );

    const setStableViewportHeight = () => {
      stableViewportHeight = Math.round(
        window.visualViewport ? window.visualViewport.height : window.innerHeight
      );
      page.style.setProperty("--zg-stable-vh", `${stableViewportHeight}px`);
    };

    setStableViewportHeight();

    const heroScroll = page.querySelector<HTMLElement>(".hero-scroll");
    const hero = page.querySelector<HTMLElement>(".hero");
    const heroImage = page.querySelector<HTMLImageElement>(".hero__image");

    const rootedScroll = page.querySelector<HTMLElement>(".rooted-scroll");
    const rootedSection = page.querySelector<HTMLElement>(".rooted");
    const wordLeft = page.querySelector<HTMLElement>(".rooted__word--left");
    const wordRight = page.querySelector<HTMLElement>(".rooted__word--right");
    const rootedImageWrap =
      page.querySelector<HTMLElement>(".rooted__image-wrap");
    const rootedColumns = page.querySelector<HTMLElement>(".rooted__columns");
    const rootedStackedMq = window.matchMedia("(max-width: 767px)");

    const work = page.querySelector<HTMLElement>(".work");
    const workGroup = page.querySelector<HTMLElement>(".work__group");
    const workText = page.querySelector<HTMLElement>(".work__text");
    const workLabel = page.querySelector<HTMLElement>(".work__label");

    const systemScroll = page.querySelector<HTMLElement>(".system-scroll");
    const stages = Array.from(
      page.querySelectorAll<HTMLElement>(".system .stage")
    );
    const orbit = page.querySelector<HTMLElement>(".sys-orbit");
    const rotateImgs = Array.from(
      page.querySelectorAll<HTMLElement>(".sys-rotate-img")
    );
    const lastProducts = Array.from(
      page.querySelectorAll<HTMLElement>(".stage--all .sys-products img")
    );
    const system = page.querySelector<HTMLElement>(".system");
    const sysDivider = page.querySelector<HTMLElement>(".zg-theme-divider");
    const rotateStageIndex = 3;
    const splitMobile = window.matchMedia("(max-width: 1023px)");

    const logo = page.querySelector<HTMLElement>(".logo");
    const footer = page.querySelector<HTMLElement>(".zg-home-official-footer");
    const footerLogo = page.querySelector<HTMLElement>(".zg-home-footer-logo");
    const darkLogoSections = Array.from(
      page.querySelectorAll<HTMLElement>(
        ".hero-scroll, .rooted-scroll, .mind, .system-scroll, .faq, .zg-home-official-footer"
      )
    );
    const toneSections = Array.from(
      page.querySelectorAll<HTMLElement>("[data-header-tone]")
    );

    const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);
    const smootherstep = (value: number) => {
      const t = clamp01(value);
      return t * t * t * (t * (t * 6 - 15) + 10);
    };
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const smoothstep = (t: number) => {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      return t * t * (3 - 2 * t);
    };
    const orbitRotate = (local: number) => {
      if (local <= 0) return 0;
      if (local >= 1) return 360;
      const firstStop = 0.5;
      const holdEnd = 0.66;
      if (local < firstStop) {
        return easeInOutCubic(local / firstStop) * 270;
      }
      if (local < holdEnd) {
        return 270;
      }
      return 270 + easeInOutCubic((local - holdEnd) / (1 - holdEnd)) * 90;
    };

    function getHeroCoverMetrics() {
      if (!hero || !heroImage) return null;
      const heroRect = hero.getBoundingClientRect();
      const heroContent = heroImage.parentElement;
      const boxWidth = heroImage.clientWidth;
      const boxHeight = heroImage.clientHeight;
      const naturalWidth = heroImage.naturalWidth || boxWidth;
      const naturalHeight = heroImage.naturalHeight || boxHeight;
      if (!boxWidth || !boxHeight || !naturalWidth || !naturalHeight) {
        return null;
      }

      const imageRatio = naturalWidth / naturalHeight;
      const boxRatio = boxWidth / boxHeight;
      const visibleWidth =
        boxRatio > imageRatio ? boxHeight * imageRatio : boxWidth;
      const visibleHeight =
        boxRatio > imageRatio ? boxHeight : boxWidth / imageRatio;

      const contentTop = heroContent ? heroContent.offsetTop : 0;
      const imageTop = heroImage.offsetTop;
      const startCenterY = contentTop + imageTop + boxHeight / 2;
      const heroWidth = heroRect.width + 8;
      const heroHeight = heroRect.height + 8;

      const coverScale = Math.max(
        heroWidth / visibleWidth,
        heroHeight / visibleHeight
      );

      return {
        scaleAtEighty: coverScale * 1.003,
        finalScale: coverScale * 1.013,
        targetShiftY: heroRect.height / 2 - startCenterY,
      };
    }

    function updateHero() {
      if (!heroScroll || !hero || !heroImage) return;
      const viewportHeight = stableViewportHeight;
      const total = heroScroll.offsetHeight - viewportHeight;
      if (total <= 0) return;

      const scrollTop = window.scrollY || window.pageYOffset || 0;
      const heroStart = heroScroll.offsetTop;
      const heroTrackEnd = heroStart + heroScroll.offsetHeight;
      const progress = clamp01((scrollTop - heroStart) / total);
      const metrics = getHeroCoverMetrics();

      if (metrics) {
        let scale: number;
        if (progress <= 0.8) {
          scale =
            1 +
            (metrics.scaleAtEighty - 1) * smootherstep(progress / 0.8);
        } else {
          scale =
            metrics.scaleAtEighty +
            (metrics.finalScale - metrics.scaleAtEighty) *
            smootherstep((progress - 0.8) / 0.2);
        }

        const positionProgress = smootherstep(clamp01(progress / 0.8));
        const shiftY = metrics.targetShiftY * positionProgress;
        const roundedScale = Math.round(scale * 10000) / 10000;
        const roundedShiftY = Math.round(shiftY * 2) / 2;

        heroImage.style.transform = `translate3d(0,${roundedShiftY}px,0) scale3d(${roundedScale},${roundedScale},1)`;
      }

      const fade = Math.max(0, 1 - progress / 0.3);
      root.style.setProperty("--hero-fade", fade.toFixed(4));

      const heroIsActive =
        scrollTop >= heroStart && scrollTop < heroTrackEnd;
      if (logo) {
        logo.classList.toggle(
          "logo--hero-grey",
          heroIsActive && progress >= 0.7 && progress < 0.8
        );
        logo.classList.toggle(
          "logo--hero-white",
          heroIsActive && progress >= 0.8
        );
        if (!heroIsActive) {
          logo.classList.remove("logo--hero-grey", "logo--hero-white");
        }
      }
    }

    function applyStackedImage(imageP: number) {
      if (!rootedImageWrap) return;
      rootedImageWrap.style.removeProperty("width");
      rootedImageWrap.style.removeProperty("margin-top");
      rootedImageWrap.style.removeProperty("margin-bottom");
      rootedImageWrap.style.removeProperty("margin-block");

      if (imageP <= 0) {
        rootedImageWrap.style.opacity = "0";
        rootedImageWrap.style.setProperty("transform", "scale(0.12)", "important");
        rootedImageWrap.style.setProperty("max-height", "0px", "important");
        rootedImageWrap.style.setProperty("margin-top", "0px", "important");
        rootedImageWrap.style.setProperty("margin-bottom", "0px", "important");
        return;
      }

      const eased = smootherstep(imageP);
      const scale = 0.12 + eased * 0.88;
      const spacing = clamp01(imageP * 3) * 10;
      const image = rootedImageWrap.querySelector<HTMLElement>(".rooted__image");
      const finalHeight = image
        ? image.offsetHeight
        : window.innerWidth >= 480
          ? 200
          : 170;

      rootedImageWrap.style.setProperty(
        "transform",
        `scale(${scale.toFixed(4)})`,
        "important"
      );
      rootedImageWrap.style.setProperty(
        "max-height",
        `${(finalHeight * eased).toFixed(2)}px`,
        "important"
      );
      rootedImageWrap.style.setProperty(
        "margin-top",
        `${spacing.toFixed(2)}px`,
        "important"
      );
      rootedImageWrap.style.setProperty(
        "margin-bottom",
        `${(spacing * 3).toFixed(2)}px`,
        "important"
      );
      rootedImageWrap.style.opacity = Math.min(imageP * 2, 1).toFixed(4);
    }

    function clearWordInlineStyles() {
      if (!wordLeft || !wordRight) return;
      [
        "position",
        "left",
        "right",
        "top",
        "transform",
      ].forEach((prop) => {
        wordLeft.style.removeProperty(prop);
        wordRight.style.removeProperty(prop);
      });
    }

    function updateRooted() {
      if (!rootedScroll || !wordLeft || !wordRight) return;
      const stacked = rootedStackedMq.matches;
      if (rootedSection) {
        rootedSection.classList.toggle("rooted--stacked", stacked);
        rootedSection.classList.toggle("rooted--mobile", stacked);
      }

      const total = rootedScroll.offsetHeight - stableViewportHeight;
      if (total <= 0) {
        if (stacked) {
          clearWordInlineStyles();
          applyStackedImage(0);
        }
        return;
      }

      const progress = Math.min(
        Math.max((window.scrollY - rootedScroll.offsetTop) / total, 0),
        1
      );

      if (stacked) {
        const imageP = Math.min(Math.max((progress - 0.04) / 0.56, 0), 1);
        const colProgress = Math.min(Math.max((progress - 0.72) / 0.28, 0), 1);
        clearWordInlineStyles();
        applyStackedImage(imageP);
        if (rootedColumns) {
          rootedColumns.style.opacity = colProgress.toFixed(4);
          rootedColumns.style.transform = `translateY(${(
            (1 - colProgress) *
            16
          ).toFixed(2)}px)`;
        }
        return;
      }

      if (rootedImageWrap) {
        rootedImageWrap.style.width = "";
        rootedImageWrap.style.maxHeight = "";
        rootedImageWrap.style.marginTop = "";
        rootedImageWrap.style.marginBottom = "";
        rootedImageWrap.style.removeProperty("margin-block");
      }
      clearWordInlineStyles();

      if (rootedColumns && rootedImageWrap) {
        const imageBottom =
          rootedImageWrap.offsetTop + rootedImageWrap.offsetHeight / 2;
        rootedColumns.style.top = `${(imageBottom + 12).toFixed(2)}px`;
      }

      const pad = 48;
      const travelL = Math.max(
        0,
        window.innerWidth / 2 - wordLeft.offsetWidth - pad
      );
      const travelR = Math.max(
        0,
        window.innerWidth / 2 - wordRight.offsetWidth - pad
      );

      wordLeft.style.setProperty(
        "transform",
        `translateY(-50%) translateX(${(-travelL * progress).toFixed(2)}px)`,
        "important"
      );
      wordRight.style.setProperty(
        "transform",
        `translateY(-50%) translateX(${(travelR * progress).toFixed(2)}px)`,
        "important"
      );

      const appear = Math.min(Math.max((progress - 0.08) / 0.28, 0), 1);
      if (rootedImageWrap) {
        const leftRect = wordLeft.getBoundingClientRect();
        const rightRect = wordRight.getBoundingClientRect();
        const gap = rightRect.left - leftRect.right - pad;
        let mediaWidth = rootedImageWrap.offsetWidth;
        if (!mediaWidth) {
          mediaWidth =
            window.innerWidth >= 1680
              ? 634
              : Math.min(512, window.innerWidth * 0.54);
        }
        const maxScale = mediaWidth > 0 ? Math.max(0, gap / mediaWidth) : 0;
        const scale = Math.min(appear, maxScale);
        rootedImageWrap.style.setProperty(
          "transform",
          `translate(-50%, -50%) scale(${scale.toFixed(4)})`,
          "important"
        );
        rootedImageWrap.style.setProperty(
          "opacity",
          scale > 0.001 ? appear.toFixed(4) : "0",
          "important"
        );
      }

      const colProgress = Math.min(Math.max((progress - 0.68) / 0.18, 0), 1);
      if (rootedColumns) {
        rootedColumns.style.opacity = colProgress.toFixed(4);
        rootedColumns.style.transform = `translateX(-50%) translateY(${(
          (1 - colProgress) *
          20
        ).toFixed(2)}px)`;
      }
    }

    function updateWork() {
      if (!work || !workText || !workLabel || !workGroup) return;
      const start = work.offsetTop - stableViewportHeight;
      const total = work.offsetHeight + stableViewportHeight;
      if (total <= 0) return;

      const progress = Math.min(Math.max((window.scrollY - start) / total, 0), 1);
      const mobileWork = window.innerWidth <= 640;
      const bottomGap = mobileWork ? 24 : 32;
      const moveStart = mobileWork ? 0.24 : 0.18;
      const moveProgress =
        progress <= moveStart
          ? 0
          : Math.min((progress - moveStart) / (1 - moveStart), 1);

      workLabel.style.transform = "none";
      workText.style.transform = "none";

      const groupBottom = workGroup.offsetTop + workGroup.offsetHeight;
      const maxTravel = Math.max(0, work.clientHeight - groupBottom - bottomGap);
      const travel = Math.min(moveProgress * maxTravel, maxTravel);
      workGroup.style.transform = `translate3d(0,${travel.toFixed(2)}px,0)`;
    }

    function updateSystem() {
      if (!systemScroll || !stages.length) return;
      const total = systemScroll.offsetHeight - stableViewportHeight;
      if (total <= 0) return;

      const scrollY =
        window.pageYOffset || document.documentElement.scrollTop || 0;
      const progress =
        Math.round(clamp01((scrollY - systemScroll.offsetTop) / total) * 10000) /
        10000;

      const n = stages.length;
      const enterEnd = 0.25;
      const exitStart = 0.75;

      for (let i = 0; i < n; i++) {
        const seg = 1 / n;
        const local = (progress - i * seg) / seg;
        let opacity: number;

        if (local <= 0) {
          opacity = i === 0 ? 1 : 0;
        } else if (local >= 1) {
          opacity = i === n - 1 ? 1 : 0;
        } else if (local < enterEnd) {
          opacity = i === 0 ? 1 : local / enterEnd;
        } else if (local > exitStart) {
          opacity =
            i === n - 1 ? 1 : 1 - (local - exitStart) / (1 - exitStart);
        } else {
          opacity = 1;
        }

        stages[i].style.opacity = opacity.toFixed(3);
        stages[i].style.pointerEvents = opacity > 0.5 ? "auto" : "none";

        if (i >= 1 && i <= 2) {
          const enterT = Math.min(Math.max(local / enterEnd, 0), 1);
          const exitT = Math.min(
            Math.max((local - exitStart) / (1 - exitStart), 0),
            1
          );
          const card = stages[i].querySelector<HTMLElement>(".sys-card");
          const cardImg =
            stages[i].querySelector<HTMLElement>(".sys-card__img img");
          const title = stages[i].querySelector<HTMLElement>(".stage__title");
          const divider =
            stages[i].querySelector<HTMLElement>(".sys-split-divider");
          const mobileSplit = splitMobile.matches;

          if (cardImg) {
            const imageMove = mobileSplit
              ? Math.round((1 - enterT) * -48)
              : Math.round((1 - enterT) * 120);
            cardImg.style.transform = mobileSplit
              ? `translate3d(0,${imageMove}px,0) scale(1.000)`
              : `translate3d(${imageMove}%,0,0)`;
          }

          if (title) {
            if (mobileSplit) {
              const titleMove = Math.round((1 - enterT) * -36);
              title.style.transform = `translate3d(0,${titleMove}px,0)`;
            } else {
              const desktopTitleMove = Math.round((1 - enterT) * -50);
              title.style.transform = `translate3d(0,calc(-50% + ${desktopTitleMove}px),0)`;
            }
          }

          if (divider) {
            if (mobileSplit) {
              divider.style.removeProperty("opacity");
              divider.style.removeProperty("visibility");
            } else {
              divider.style.opacity = "0";
            }
          }

          if (card) {
            card.style.transform = mobileSplit
              ? "none"
              : `translateY(-50%) translateX(${(exitT * -180).toFixed(1)}px)`;
          }
        }
      }

      if (system) {
        const splitSeg = 1 / n;
        const inSplitRange = progress >= splitSeg && progress <= splitSeg * 3;
        let splitVisible = false;
        for (let d = 1; d <= 2; d++) {
          const op = stages[d]?.style.opacity
            ? parseFloat(stages[d].style.opacity)
            : 0;
          if (op > 0.05) {
            splitVisible = true;
            break;
          }
        }
        const inSplit = !splitMobile.matches && (inSplitRange || splitVisible);
        system.classList.toggle("is-split", inSplit);
        if (sysDivider) {
          sysDivider.style.visibility = inSplit ? "visible" : "hidden";
          if (!inSplit) {
            sysDivider.style.opacity = "0";
          } else {
            sysDivider.style.removeProperty("opacity");
          }
        }
      }

      const rSeg = 1 / n;
      const rLocal = Math.min(
        Math.max((progress - rotateStageIndex * rSeg) / rSeg, 0),
        1
      );
      const deg = 90 - orbitRotate(smoothstep(rLocal));
      if (orbit) {
        orbit.style.transform = `translate(-50%, -50%) rotate(${deg.toFixed(
          2
        )}deg)`;
      }
      rotateImgs.forEach((img) => {
        img.style.transform = `translate(-50%, -50%) rotate(${(-deg).toFixed(
          2
        )}deg)`;
      });

      const lLocal = Math.min(
        Math.max((progress - (n - 1) * (1 / n)) / (1 / n), 0),
        1
      );
      const count = lastProducts.length;
      lastProducts.forEach((img, j) => {
        const order = count - 1 - j;
        const start = order * 0.12;
        const t = Math.min(Math.max((lLocal - start) / 0.3, 0), 1);
        const dropY = (1 - t) * -60;
        img.style.transform = `translateY(${dropY.toFixed(1)}px)`;
        img.style.opacity = t.toFixed(3);
      });
    }

    let cachedLogoWidth = 0;
    let cachedLogoHeight = 0;

    function getLogoDimensions() {
      const image =
        logo?.querySelector<HTMLElement>(".logo__image") ||
        logo?.querySelector<HTMLElement>("img");
      return {
        w:
          (image && (image.offsetWidth || image.getBoundingClientRect().width)) ||
          logo?.offsetWidth ||
          144,
        h:
          (image && (image.offsetHeight || image.getBoundingClientRect().height)) ||
          logo?.offsetHeight ||
          90,
      };
    }

    function cacheLogoDimensions() {
      if (!logo) return;
      const prev = logo.style.transform;
      logo.style.transform = "none";
      const dims = getLogoDimensions();
      cachedLogoWidth = dims.w;
      cachedLogoHeight = dims.h;
      logo.style.transform = prev;
    }

    function updateLogoState() {
      if (!logo || !footer || !footerLogo) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dims = getLogoDimensions();
      const baseWidth = cachedLogoWidth || dims.w;
      const baseHeight = cachedLogoHeight || dims.h;
      let useDark = false;

      const footerRect = footer.getBoundingClientRect();
      const footerLogoRect = footerLogo.getBoundingClientRect();
      const mobile = vw <= 640;
      const footerMobile = vw >= 320 && vw <= 770;
      const isTablet = vw >= 600 && vw < 900;
      const startX = mobile ? 18 : 20;
      const startY = vh - (mobile ? 24 : 40) - baseHeight;
      let progress = 0;

      if (footerRect.top < vh) {
        progress = Math.max(0, Math.min(1, (vh - footerRect.top) / (vh * 0.65)));
      }

      const targetWidth = footerMobile ? 62 : isTablet ? 92 : 106;
      const footerX = footerLogoRect.width
        ? footerLogoRect.left
        : footerMobile
          ? 18
          : 20;
      const footerY = footerLogoRect.height
        ? footerLogoRect.top
        : footerRect.top + (footerMobile ? 160 : 218);
      const targetScale = targetWidth / baseWidth;
      const x = startX + (footerX - startX) * progress;
      const y = startY + (footerY - startY) * progress;
      const scale = 1 + (targetScale - 1) * progress;
      const centerY = y + (baseHeight * scale) / 2;

      darkLogoSections.forEach((section) => {
        const r = section.getBoundingClientRect();
        if (centerY >= r.top && centerY <= r.bottom) useDark = true;
      });

      logo.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      logo.classList.toggle("logo--dark", useDark);
      logo.style.opacity = "1";
      logo.style.visibility = "visible";
      logo.style.pointerEvents = "auto";
    }

    function updateStoryHeaderTone() {
      if (!document.body || !toneSections.length) return;
      const sampleY = window.innerWidth <= 767 ? 88 : 44;
      let tone = "dark";
      for (const sec of toneSections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= sampleY && rect.bottom > sampleY) {
          tone = sec.getAttribute("data-header-tone") || "dark";
          break;
        }
      }
      document.body.classList.remove(
        "zg-home-header-light",
        "zg-home-header-dark",
        "zg-product-header-light",
        "zg-product-header-dark"
      );
      document.body.classList.toggle("zg-story-header-light", tone === "light");
      document.body.classList.toggle("zg-story-header-dark", tone !== "light");
    }

    function updateAll() {
      ticking = false;
      updateHero();
      updateRooted();
      updateWork();
      updateSystem();
      updateLogoState();
      updateStoryHeaderTone();
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateAll);
      }
    }

    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const currentWidth = window.innerWidth;
        if (Math.abs(currentWidth - initialViewportWidth) > 20) {
          initialViewportWidth = currentWidth;
          setStableViewportHeight();
        }
        cacheLogoDimensions();
        updateAll();
      }, 160);
    };

    cacheLogoDimensions();
    updateAll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("load", updateAll);

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", updateAll);
      document.body.classList.remove(
        "zg-story-header-light",
        "zg-story-header-dark"
      );
    };
  }, []);

  return (
    <>
      <SiteHeader mode="fixed" />
      <StarOverlay />
      <div id="zg-our-story-page" ref={pageRef}>
        <div className="hero-scroll" data-header-tone="dark">
          <section className="hero">
            <div className="hero__content">
              <img
                decoding="async"
                src="/sites/zeyraglow/media/90b091ade6edf3233b5307f926e1a1c3d575b5c3.png"
                alt="Zeyra Glow product"
                className="hero__image"
              />
              <p className="hero__text">
                Zeyra Glow came from
                <br />
                paying attention to what
                <br />
                people keep using
              </p>
            </div>
          </section>
        </div>

        <section className="story" data-header-tone="light">
          <h2 className="story__heading">
            We returned to simple
            <br />
            formats and refined
            <br />
            them carefully
          </h2>

          <div className="story__panel">
            <img
              decoding="async"
              src="/sites/zeyraglow/media/Rectangle-1739338322.png"
              alt="Zeyra Glow powder texture"
              className="story__image"
            />
            <div className="story__columns">
              <p className="story__text">
                Many products feel impressive at first, but daily comfort is
                what makes them stay.
              </p>
              <p className="story__text">
                We focused on textures that remain easy, after repeated use, not
                only the first time.
              </p>
            </div>
          </div>
        </section>

        <div className="rooted-scroll" data-header-tone="dark">
          <section className="rooted">
            <div className="rooted__stack">
              <span className="rooted__word rooted__word--left">Rooted in</span>
              <div className="rooted__image-wrap">
                <img
                  decoding="async"
                  src="/sites/zeyraglow/media/Rectangle-1739338333.png"
                  alt="Moroccan blue wave texture"
                  className="rooted__image"
                />
              </div>
              <span className="rooted__word rooted__word--right">Morocco</span>
            </div>
            <div className="rooted__columns">
              <p className="rooted__text">
                For generations, Moroccan women have trusted this indigo blue
                powder in their skincare, prized for leaving the skin soft, even
                and naturally radiant.
              </p>
              <p className="rooted__text">
                We carry that tradition into the everyday, pairing this with
                ingredients Morocco is loved for, like argan oil and desert
                botanicals.
              </p>
            </div>
          </section>
        </div>

        <section className="work" data-header-tone="light">
          <img
            decoding="async"
            src="/sites/zeyraglow/media/e8b26ed3f20478e8b871cdd733ee01b3b1c95b03.png"
            alt="Skin with product applied"
            className="work__image"
          />
          <div className="work__content">
            <div className="work__group">
              <span className="work__label">
                How
                <br />
                we work
              </span>
              <div className="work__text">
                <p>
                  We refine our formulas carefully. Every texture, scent and
                  ingredient is chosen with long-term comfort in mind.
                </p>
                <p>
                  Our formulas are designed to be gentle, safe and comfortable
                  for everyday use.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mind" data-header-tone="dark">
          <h2 className="mind__label">
            What we
            <br />
            keep in mind
          </h2>
          <ul className="mind__list">
            <li className="mind__item">
              <span className="mind__key">A.</span>
              <span className="mind__value">Gentle cleansing</span>
            </li>
            <li className="mind__item">
              <span className="mind__key">B.</span>
              <span className="mind__value">Balanced hydration</span>
            </li>
            <li className="mind__item">
              <span className="mind__key">C.</span>
              <span className="mind__value">Comfort in warm climates</span>
            </li>
            <li className="mind__item">
              <span className="mind__key">D.</span>
              <span className="mind__value">Subtle scent</span>
            </li>
          </ul>
        </section>

        <div className="system-scroll" data-header-tone="dark">
          <section className="system">
            <div className="stage stage--intro">
              <p className="stage__title">
                Luxury begins with what your skin needs
              </p>
            </div>

            <div className="stage stage--split">
              <p className="stage__title stage__title--side">
                Some people only
                <br />
                use the powder
              </p>
              <div className="sys-split-divider" aria-hidden="true" />
              <Link className="sys-card" href="/product/glow-nila-powder">
                <div className="sys-card__img">
                  <img
                    decoding="async"
                    src="/sites/zeyraglow/media/image-powder.png"
                    alt="Glow Nila Powder"
                  />
                </div>
                <div className="sys-card__meta">
                  <span className="sys-card__name">Glow Nila Powder</span>
                  <span className="sys-card__more">More</span>
                </div>
              </Link>
            </div>

            <div className="stage stage--split">
              <p className="stage__title stage__title--side">
                Some use the cream
                <br />
                every night
              </p>
              <div className="sys-split-divider" aria-hidden="true" />
              <Link className="sys-card" href="/product/glow-nila-body-cream">
                <div className="sys-card__img">
                  <img
                    decoding="async"
                    src="/sites/zeyraglow/media/dark-cream.png"
                    alt="Glow Nila Body Cream"
                  />
                </div>
                <div className="sys-card__meta">
                  <span className="sys-card__name">Glow Nila Body Cream</span>
                  <span className="sys-card__more">More</span>
                </div>
              </Link>
            </div>

            <div className="zg-theme-divider" aria-hidden="true" />

            <div className="stage stage--rotate">
              <span className="sys-circle" aria-hidden="true" />
              <div className="sys-orbit">
                <img
                  decoding="async"
                  src="/sites/zeyraglow/media/dark-cream-2.png"
                  alt=""
                  className="sys-rotate-img sys-rotate-img--left"
                />
                <img
                  decoding="async"
                  src="/sites/zeyraglow/media/dark-cream-1.png"
                  alt=""
                  className="sys-rotate-img sys-rotate-img--right"
                />
              </div>
              <p className="stage__title">
                Some rotate depending
                <br />
                on weather or time
              </p>
            </div>

            <div className="stage stage--all">
              <p className="stage__title">
                The products are
                <br />
                designed to allow that
              </p>
              <div className="sys-products">
                <Link
                  href="/product/glow-nila-body-scrub"
                  aria-label="Glow Nila Body Scrub"
                >
                  <img
                    decoding="async"
                    src="/sites/zeyraglow/media/Rectangle-1739338298.png"
                    alt="Glow Nila Body Scrub"
                  />
                </Link>
                <Link
                  href="/product/glow-nila-body-cream"
                  aria-label="Glow Nila Body Cream"
                >
                  <img
                    decoding="async"
                    src="/sites/zeyraglow/media/Rectangle-1739338299.png"
                    alt="Glow Nila Body Cream"
                  />
                </Link>
                <Link
                  href="/product/glow-nila-powder"
                  aria-label="Glow Nila Powder"
                >
                  <img
                    decoding="async"
                    src="/sites/zeyraglow/media/Rectangle-1739338300-1.png"
                    alt="Glow Nila Powder"
                  />
                </Link>
                <Link
                  href="/product/signature-bag"
                  aria-label="Signature Bag"
                >
                  <img
                    decoding="async"
                    src="/sites/zeyraglow/media/Rectangle-1739338301.png"
                    alt="Signature Bag"
                  />
                </Link>
              </div>
              <Link href="/shop" className="sys-shop">
                <span>Shop our products</span>
              </Link>
            </div>
          </section>
        </div>

        <section className="faq" data-header-tone="dark">
          <h2 className="faq__label">Frequently asked questions</h2>

          <div className="faq__panel">
            <ol className="faq__list">
              {STORY_FAQS.map((item) => (
                <li className="faq__item" key={item.num}>
                  <details>
                    <summary>
                      <span className="faq__num">{item.num}</span>
                      <span className="faq__q">{item.question}</span>
                    </summary>
                    <p className="faq__a">{item.answer}</p>
                  </details>
                </li>
              ))}
            </ol>

            <img
              decoding="async"
              src="/sites/zeyraglow/media/Rectangle-1739338278.png"
              alt="Zeyra Glow face mask"
              className="faq__image"
            />
          </div>
        </section>

        <Link className="logo" href="/" aria-label="Go to Zeyra Glow home">
          <img
            decoding="async"
            src="/sites/zeyraglow/media/site-logo-black.svg"
            alt="Zeyra Glow"
            className="logo__image"
          />
        </Link>

        <footer
          className="zg-home-official-footer"
          data-header-tone="dark"
          aria-label="Footer"
        >
          <div className="zg-home-footer-inner">
            <div className="zg-home-footer-brand">
              <Link href="/" aria-label="Zeyra Glow home">
                <img
                  decoding="async"
                  className="zg-home-footer-logo"
                  src="/sites/zeyraglow/media/site-logo-black.svg"
                  alt="Zeyra Glow"
                />
              </Link>
              <p className="zg-home-footer-copy">
                &copy; Zeyra Glow,
                <br />
                All rights reserved
              </p>
            </div>

            <nav
              className="zg-home-footer-nav"
              aria-label="Footer navigation"
            >
              <div className="zg-home-footer-group">
                <p className="zg-home-footer-label">Products</p>
                <div className="zg-home-footer-links">
                  <Link
                    className="zg-home-footer-link"
                    href="/product/glow-nila-body-scrub"
                  >
                    Glow Nila Body Scrub
                  </Link>
                  <Link
                    className="zg-home-footer-link"
                    href="/product/glow-nila-body-cream"
                  >
                    Glow Nila Body Cream
                  </Link>
                  <Link
                    className="zg-home-footer-link"
                    href="/product/glow-nila-powder"
                  >
                    Glow Nila Powder
                  </Link>
                  <Link
                    className="zg-home-footer-link"
                    href="/product/signature-bag"
                  >
                    The Zeyra Ritual Bag
                  </Link>
                </div>
              </div>

              <div className="zg-home-footer-group">
                <p className="zg-home-footer-label">Pages</p>
                <div className="zg-home-footer-links">
                  <Link className="zg-home-footer-link" href="/">
                    Home
                  </Link>
                  <Link className="zg-home-footer-link" href="/our-story">
                    Our story
                  </Link>
                  <Link className="zg-home-footer-link" href="/shop">
                    Shop
                  </Link>
                  <br />
                  <Link
                    className="zg-home-footer-link"
                    href="/legal?tab=shipping"
                  >
                    Shipping &amp; returns
                  </Link>
                  <Link
                    className="zg-home-footer-link"
                    href="/legal?tab=privacy"
                  >
                    Privacy policy
                  </Link>
                  <Link
                    className="zg-home-footer-link"
                    href="/legal?tab=terms"
                  >
                    Terms &amp; conditions
                  </Link>
                </div>
              </div>

              <div className="zg-home-footer-group">
                <p className="zg-home-footer-label zg-home-footer-contact-label">
                  <span className="zg-home-contact-label-mobile">Contacts</span>
                  <span className="zg-home-contact-label-desktop">
                    Phone
                    <br />
                    Email
                    <br />
                    Instagram
                  </span>
                </p>
                <div className="zg-home-footer-contact">
                  <a className="zg-home-footer-link" href="tel:+971556222014">
                    +971 50 512 7936
                  </a>
                  <a
                    className="zg-home-footer-link"
                    href="mailto:enquiries@zeyraglow.com"
                  >
                    enquiries@zeyraglow.com
                  </a>
                  <a
                    className="zg-home-footer-link"
                    href="https://www.instagram.com/zeyraglow/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    @zeyraglow
                  </a>
                </div>
              </div>
            </nav>
          </div>
        </footer>
      </div>
    </>
  );
}
