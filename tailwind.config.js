/** @type {import('tailwindcss').Config} */
// Success and warning have no M3 role: they keep fixed hues. Everything else maps onto a role.
const steps = { 50: 96, 100: 92, 200: 85, 300: 74, 400: 62, 500: 50, 600: 41, 700: 33, 800: 25, 900: 18, 950: 11 };
const scale = (h, sat) =>
  Object.fromEntries(
    Object.entries(steps).map(([k, l]) => [k, `hsl(${h} ${sat}% ${l}% / <alpha-value>)`]),
  );
// Shades 50-200 are tints of the role over the surface; 300 and up are the role itself.
const tints = { 50: 8, 100: 16, 200: 28 };
const role = (name) =>
  Object.fromEntries(
    Object.keys(steps).map((k) => {
      const base = `var(--md-sys-color-${name})`;
      const color = tints[k] ? `color-mix(in srgb, ${base} ${tints[k]}%, var(--md-sys-color-surface))` : base;
      return [k, `color-mix(in srgb, ${color} calc(<alpha-value> * 100%), transparent)`];
    }),
  );
const palette = {
  emerald: scale(152, 40),
  green: scale(152, 40),
  teal: scale(170, 38),
  amber: scale(38, 70),
  yellow: scale(42, 70),
  orange: scale(24, 68),
  rose: role("error"),
  red: role("error"),
  sky: role("primary"),
  blue: role("primary"),
  cyan: role("primary"),
  indigo: role("primary"),
  violet: role("tertiary"),
  purple: role("tertiary"),
  fuchsia: role("tertiary"),
  slate: role("on-surface-variant"),
  gray: role("on-surface-variant"),
  zinc: role("on-surface-variant"),
};

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Google Sans Flex", "Roboto Flex", "system-ui", "sans-serif"],
        display: ["Google Sans Flex", "Roboto Flex", "system-ui", "sans-serif"],
      },
      // M3 shape scale
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
        "2xl": "28px",
        "3xl": "32px",
      },
      colors: {
        ...palette,
        background: "color-mix(in srgb, var(--background) calc(<alpha-value> * 100%), transparent)",
        foreground: "color-mix(in srgb, var(--foreground) calc(<alpha-value> * 100%), transparent)",
        card: {
          DEFAULT: "color-mix(in srgb, var(--card) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in srgb, var(--card-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        popover: {
          DEFAULT: "color-mix(in srgb, var(--popover) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in srgb, var(--popover-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        primary: {
          DEFAULT: "color-mix(in srgb, var(--primary) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in srgb, var(--primary-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        secondary: {
          DEFAULT: "color-mix(in srgb, var(--secondary) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in srgb, var(--secondary-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        muted: {
          DEFAULT: "color-mix(in srgb, var(--muted) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in srgb, var(--muted-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        accent: {
          DEFAULT: "color-mix(in srgb, var(--accent) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in srgb, var(--accent-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        destructive: {
          DEFAULT: "color-mix(in srgb, var(--destructive) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in srgb, var(--destructive-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        border: "color-mix(in srgb, var(--border) calc(<alpha-value> * 100%), transparent)",
        input: "color-mix(in srgb, var(--input) calc(<alpha-value> * 100%), transparent)",
        ring: "color-mix(in srgb, var(--ring) calc(<alpha-value> * 100%), transparent)",
      },
      boxShadow: {
        soft: "0 8px 12px 6px rgb(0 0 0 / 0.15), 0 4px 4px rgb(0 0 0 / 0.3)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
