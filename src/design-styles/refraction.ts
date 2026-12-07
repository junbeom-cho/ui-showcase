/**
 * Liquid glass bends the backdrop with an SVG filter inside backdrop-filter,
 * which only Chromium renders. Other browsers get the plain-glass fallback.
 */
export function supportsRefraction(
  nav: Pick<Navigator, "userAgentData"> = navigator,
): boolean {
  return (
    nav.userAgentData?.brands?.some((b) => b.brand === "Chromium") ?? false
  );
}
