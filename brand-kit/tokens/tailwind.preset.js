// Tailwind preset for the AWS Student Builder Group (UCC) look.
// Usage in tailwind.config.js:  presets: [require("./brand-kit/tokens/tailwind.preset.js")]
// Requires tokens.css to be imported globally (values come from CSS variables).
module.exports = {
  theme: {
    extend: {
      colors: {
        sbg: {
          black: "var(--sbg-black)",
          white: "var(--sbg-white)",
          rule: "var(--sbg-rule)",
          orange: { DEFAULT: "var(--sbg-orange)", dark: "var(--sbg-orange-dark)" },
          green: { DEFAULT: "var(--sbg-green)", dark: "var(--sbg-green-dark)" },
          blue: { DEFAULT: "var(--sbg-blue)", dark: "var(--sbg-blue-dark)" },
          purple: { DEFAULT: "var(--sbg-purple)", dark: "var(--sbg-purple-dark)" },
          pink: { DEFAULT: "var(--sbg-pink)", dark: "var(--sbg-pink-dark)" },
        },
      },
      fontFamily: {
        display: "var(--sbg-font-display)",
        body: "var(--sbg-font-body)",
      },
      spacing: {
        cell: "var(--sbg-cell)",
        "cell-2": "calc(var(--sbg-cell) * 2)",
        "cell-3": "calc(var(--sbg-cell) * 3)",
      },
      borderColor: { DEFAULT: "var(--sbg-rule)" },
      borderRadius: { none: "0" },
    },
  },
};
