import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        teal: {
          DEFAULT: '#0E3B3C',
          dark: '#0A2E2F',
          panel: '#134C4D',
        },
        saffron: {
          DEFAULT: '#F0A04B',
          // Darker shade for saffron text on light backgrounds (AA contrast)
          deep: '#9A5A12',
        },
        page: '#F7F5EF',
        ink: '#1B2626',
        muted: '#4A5A58',
        line: '#DCE3E0',
        whatsapp: {
          DEFAULT: '#1F8A5B',
          // Deeper shade for white button text (AA contrast at body sizes)
          deep: '#18704A',
        },
      },
      fontFamily: {
        heading: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        input: '12px',
        card: '20px',
        'card-lg': '24px',
        pill: '999px',
      },
      maxWidth: {
        content: '1240px',
      },
      spacing: {
        gutter: '32px',
        tap: '44px',
      },
      minHeight: {
        tap: '44px',
      },
      minWidth: {
        tap: '44px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(14,59,60,0.06), 0 8px 24px rgba(14,59,60,0.08)',
        float: '0 12px 40px rgba(10,46,47,0.18)',
      },
    },
  },
  plugins: [],
} satisfies Config;
