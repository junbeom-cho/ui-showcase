import "react";

declare module "react" {
  // CSS custom properties in style objects, e.g. style={{ "--cols": 3 }}.
  // undefined leaves the property unset, as for every other CSSProperties key.
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}

declare global {
  interface Navigator {
    /** User-Agent Client Hints, which only Chromium has: https://wicg.github.io/ua-client-hints/ */
    readonly userAgentData?: { readonly brands?: readonly { brand: string }[] };
  }
}
