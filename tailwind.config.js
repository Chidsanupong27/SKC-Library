/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F6F7F5",
        surface: "#FFFFFF",
        ink: "#13211D",
        muted: "#5C6B63",
        line: "#E3E7E2",
        // Kubota Blue (corporate identity) — primary
        teal: {
          50: "#EAF7F7",
          100: "#CFEDED",
          400: "#00A8A9",
          500: "#00A8A9",
          600: "#00898A",
          700: "#036F70",
          900: "#063C3D",
        },
        // Kubota Orange (product / service identity) — accent
        amber: {
          50: "#FFF2E8",
          100: "#FFDFC4",
          500: "#FF6600",
          600: "#E05800",
          700: "#B84900",
        },
        good: "#3F8F3A",
        warn: "#C08A00",
        bad: "#C0392E",
      },
      fontFamily: {
        sans: ["'IBM Plex Sans Thai'", "'IBM Plex Sans'", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      maxWidth: {
        prose: "72ch",
      },
      boxShadow: {
        card: "0 1px 2px rgba(19, 33, 29, 0.04), 0 1px 12px rgba(19, 33, 29, 0.04)",
      },
    },
  },
  plugins: [],
};
