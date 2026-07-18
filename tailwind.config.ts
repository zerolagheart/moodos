import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Core surface tones — deep space navy, not pure black, so glass has something to refract
        space: {
          950: '#04060c',
          900: '#070b14',
          800: '#0c121f',
          700: '#131b2c',
          600: '#1b2540',
        },
        // Primary neon accent
        cyan: {
          400: '#38bdf8',
          500: '#0ea5e9',
          glow: '#7dd3fc',
        },
        // Secondary accent
        emerald: {
          400: '#34d399',
          500: '#10b981',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(56, 189, 248, 0.35)',
        'glow-emerald': '0 0 40px -8px rgba(52, 211, 153, 0.3)',
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      borderRadius: {
        '3xl': '1.75rem',
        '4xl': '2.25rem',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.05)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'grid-shift': {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '60px 60px' },
        },
      },
      animation: {
        'pulse-glow': 'pulse-glow 3.5s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        'grid-shift': 'grid-shift 8s linear infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
