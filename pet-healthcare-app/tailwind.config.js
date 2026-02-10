/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Brand Colors
        primary: "#FF6B35",
        "primary-light": "#FF8557",
        "primary-dark": "#E55A28",

        // Background Colors
        background: "#F8F9FA",
        "background-light": "#FFFFFF",
        "background-card": "#FFFFFF",

        // Text Colors
        "text-primary": "#1A1A1A",
        "text-secondary": "#6B7280",
        "text-tertiary": "#9CA3AF",

        // Border & Divider Colors
        border: "#E5E7EB",
        "border-light": "#F3F4F6",

        // Input Colors
        input: "#F9FAFB",
        "input-border": "#E5E7EB",
        "input-placeholder": "#9CA3AF",
      },
    },
  },
  plugins: [],
};
