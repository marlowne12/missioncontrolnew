import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Custom colors for dashboard
        'dashboard-bg': '#0f172a',      // slate-950
        'card-bg': '#1e293b',           // slate-900
        'card-border': '#334155',       // slate-800
        'urgent': '#ef4444',            // red-500
        'warning': '#f59e0b',           // amber-500
        'success': '#10b981',           // emerald-500
        'text-primary': '#f1f5f9',      // slate-100
        'text-secondary': '#94a3b8',    // slate-400
      },
      spacing: {
        'panel-gap': '1rem',            // Gap between panels
      },
    },
  },
  plugins: [],
};

export default config;
