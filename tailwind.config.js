export default {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        white: "#fff",
        black: "#000",
        darkgreen: {
          DEFAULT: "#16610e",
          100: "#16610e",
          200: "rgba(22, 97, 14, 0.95)",
        },
        darkorange: {
          DEFAULT: "#f97a00",
          100: "#ee7500",
          200: "rgba(249, 122, 0, 0.95)",
        },
        gray: {
          DEFAULT: "rgba(255, 255, 255, 0.7)",
          50: "#f9fafb",
          100: "#fdfffd",
          200: "#fefdf8",
          300: "#e5e7eb",
          400: "#9ca3af",
          500: "#6b7280",
          600: "#4b5563",
          700: "#374151",
          800: "#1f2937",
          900: "#111827",
        },
        dimgray: {
          DEFAULT: "rgba(86, 82, 82, 0.2)",
          100: "rgba(112, 111, 111, 0.75)",
          200: "rgba(112, 111, 111, 0.7)",
          300: "rgba(112, 111, 111, 0.1)",
        },
        gainsboro: {
          DEFAULT: "rgba(230, 230, 230, 0.65)",
          100: "#e6e6e6",
          200: "#d9d9d9",
          300: "rgba(230, 230, 230, 0.65)",
          400: "rgba(231, 231, 231, 0.7)",
        },
        lime: {
          DEFAULT: "rgba(0, 230, 27, 0.85)",
          100: "#00e61b",
        },
        darkslategray: "#01503a",
        snow: "#fffcfc",
        green: {
          DEFAULT: "#1b7d00",
          50: "#f0fdf4",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
        },
        red: {
          50: "#fef2f2",
          500: "#ef4444",
          600: "#dc2626",
        },
      },
      fontFamily: {
        inter: ["Inter", "system-ui", "sans-serif"],
        poppins: ["Poppins", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Poppins", "Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
        "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
        "4xl": ["2.25rem", { lineHeight: "2.5rem" }],
        "5xl": ["3rem", { lineHeight: "1" }],
        "6xl": ["3.75rem", { lineHeight: "1" }],
      },
      spacing: {
        18: "4.5rem",
        88: "22rem",
        128: "32rem",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
      boxShadow: {
        soft: "0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)",
        medium:
          "0 4px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 20px -5px rgba(0, 0, 0, 0.04)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
        "bounce-gentle": "bounceGentle 2s infinite",
      },
    },
  },
  corePlugins: {
    preflight: false,
  },
  plugins: [],
};
