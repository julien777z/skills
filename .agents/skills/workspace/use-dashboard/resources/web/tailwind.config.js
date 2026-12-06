import animate from "tailwindcss-animate";

export default {
  content: ["./src/**/*.{ts,tsx}", "./app/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
        card: { DEFAULT: "hsl(var(--panel))", foreground: "hsl(var(--panel-foreground))" },
        success: "hsl(var(--success))",
        warning: "hsl(var(--warning))",
        info: "hsl(var(--info))",
        link: "hsl(var(--link))",
        done: "hsl(var(--done))",
        tone: {
          sky: "hsl(var(--tone-sky))",
          fuchsia: "hsl(var(--tone-fuchsia))",
          cyan: "hsl(var(--tone-cyan))",
          teal: "hsl(var(--tone-teal))",
          lime: "hsl(var(--tone-lime))",
          yellow: "hsl(var(--tone-yellow))",
          brown: "hsl(var(--tone-brown))",
          olive: "hsl(var(--tone-olive))",
          indigo: "hsl(var(--tone-indigo))",
          plum: "hsl(var(--tone-plum))",
          forest: "hsl(var(--tone-forest))",
          violet: "hsl(var(--tone-violet))",
          magenta: "hsl(var(--tone-magenta))",
          tan: "hsl(var(--tone-tan))",
          slate: "hsl(var(--tone-slate))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "collapsible-down": { from: { height: "0" }, to: { height: "var(--radix-collapsible-content-height)" } },
        "collapsible-up": { from: { height: "var(--radix-collapsible-content-height)" }, to: { height: "0" } },
      },
      animation: {
        "collapsible-down": "collapsible-down 0.2s ease-out",
        "collapsible-up": "collapsible-up 0.2s ease-out",
      },
    },
  },
  plugins: [animate],
};
