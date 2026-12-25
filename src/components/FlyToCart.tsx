"use client";

/**
 * Smooth curved Fly-to-Cart animation using Web Animations API.
 * Launches a miniature circular product thumbnail from the clicked Add-to-Bag
 * button straight into the navbar Cart icon (#navbar-cart-icon) or mobile dock
 * bag (#mobile-cart-icon), then triggers a golden bounce pulse on arrival.
 */
export function triggerFlyToCart(
  sourceEl: HTMLElement | null,
  imageUrl?: string
) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const desktopCart = document.getElementById("navbar-cart-icon");
  const mobileCart = document.getElementById("mobile-cart-icon");
  const isVisible = (el: HTMLElement | null) => {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  // Prefer navbar cart icon on desktop/tablet; fall back to mobile dock bag if needed
  const targetEl = isVisible(desktopCart)
    ? desktopCart
    : isVisible(mobileCart)
    ? mobileCart
    : null;
  if (!targetEl) return;

  const startRect = sourceEl?.getBoundingClientRect() ?? {
    left: window.innerWidth / 2,
    top: window.innerHeight / 2,
    width: 0,
    height: 0,
  };
  const endRect = targetEl.getBoundingClientRect();

  const startX = startRect.left + startRect.width / 2;
  const startY = startRect.top + startRect.height / 2;
  const endX = endRect.left + endRect.width / 2;
  const endY = endRect.top + endRect.height / 2;

  // Parabolic arc control apex (lifts nicely above the path)
  const midX = (startX + endX) / 2;
  const midY = Math.min(startY, endY) - Math.min(130, Math.abs(startY - endY) * 0.35 + 45);

  const flyer = document.createElement("div");
  const size = 46;
  flyer.style.position = "fixed";
  flyer.style.left = `${startX - size / 2}px`;
  flyer.style.top = `${startY - size / 2}px`;
  flyer.style.width = `${size}px`;
  flyer.style.height = `${size}px`;
  flyer.style.borderRadius = "9999px";
  flyer.style.zIndex = "9999";
  flyer.style.pointerEvents = "none";
  flyer.style.overflow = "hidden";
  flyer.style.border = "2px solid #E6C994";
  flyer.style.boxShadow =
    "0 10px 28px rgba(28, 23, 20, 0.38), 0 0 18px rgba(212, 170, 106, 0.65)";
  flyer.style.background = "#1C1714";

  if (imageUrl) {
    const img = document.createElement("img");
    img.src = imageUrl;
    img.alt = "";
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "cover";
    flyer.appendChild(img);
  } else {
    flyer.style.background = "radial-gradient(circle, #F0D7A2 0%, #C59B5F 70%)";
  }

  document.body.appendChild(flyer);

  const dx1 = midX - startX;
  const dy1 = midY - startY;
  const dx2 = endX - startX;
  const dy2 = endY - startY;

  const anim = flyer.animate(
    [
      { transform: "translate3d(0px, 0px, 0) scale(0.9)", opacity: 0.96 },
      {
        transform: `translate3d(${dx1}px, ${dy1}px, 0) scale(1.12)`,
        opacity: 1,
        offset: 0.45,
      },
      {
        transform: `translate3d(${dx2}px, ${dy2}px, 0) scale(0.28)`,
        opacity: 0.45,
      },
    ],
    {
      duration: 680,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    }
  );

  anim.onfinish = () => {
    flyer.remove();
    targetEl.classList.remove("cart-icon-bump");
    // Force reflow so rapid clicks re-trigger the bounce smoothly
    void targetEl.offsetWidth;
    targetEl.classList.add("cart-icon-bump");
    window.setTimeout(() => {
      targetEl.classList.remove("cart-icon-bump");
    }, 560);
  };
}
