import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                'brand-orange': '#FF9F43',
                'brand-dark': '#dd113dff',
                canvas: '#F5F6FA',
                surface: '#FFFFFF',
            },
        },
    },
    plugins: [],
};
export default config;
