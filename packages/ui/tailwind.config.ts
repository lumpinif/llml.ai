import type { Config } from 'tailwindcss';

const config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      fontFamily: {
        departure: ['var(--font-departure-mono)'],
      },
      screens: {
        '3xl': '1600px',
        '4xl': '1800px',
      },
      spacing: {
        'scroll-anchor': 'var(--spacing-scroll-anchor)',
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        'background-subtle': 'hsl(var(--background-subtle))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          accent: 'hsl(var(--sidebar-accent))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
        },
        colors: {
          'color-1': 'hsl(var(--color-1))',
          'color-2': 'hsl(var(--color-2))',
          'color-3': 'hsl(var(--color-3))',
          'color-4': 'hsl(var(--color-4))',
          'color-5': 'hsl(var(--color-5))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
        rainbow: {
          '0%': {
            'background-position': '0%',
          },
          '100%': {
            'background-position': '200%',
          },
        },
        'aurora-border': {
          '0%, 100%': {
            borderRadius: '37% 29% 27% 27% / 28% 25% 41% 37%',
          },
          '25%': {
            borderRadius: '47% 29% 39% 49% / 61% 19% 66% 26%',
          },
          '50%': {
            borderRadius: '57% 23% 47% 72% / 63% 17% 66% 33%',
          },
          '75%': {
            borderRadius: '28% 49% 29% 100% / 93% 20% 64% 25%',
          },
        },
        'aurora-1': {
          '0%, 100%': {
            top: '0',
            right: '0',
          },
          '50%': {
            top: '50%',
            right: '25%',
          },
          '75%': {
            top: '25%',
            right: '50%',
          },
        },
        'aurora-2': {
          '0%, 100%': {
            top: '0',
            left: '0',
          },
          '60%': {
            top: '75%',
            left: '25%',
          },
          '85%': {
            top: '50%',
            left: '50%',
          },
        },
        'aurora-3': {
          '0%, 100%': {
            bottom: '0',
            left: '0',
          },
          '40%': {
            bottom: '50%',
            left: '25%',
          },
          '65%': {
            bottom: '25%',
            left: '50%',
          },
        },
        'aurora-4': {
          '0%, 100%': {
            bottom: '0',
            right: '0',
          },
          '50%': {
            bottom: '25%',
            right: '40%',
          },
          '90%': {
            bottom: '50%',
            right: '25%',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        rainbow: 'rainbow var(--speed, 2s) infinite linear',
      },
      boxShadow: {
        'card-light':
          '0px 32px 40px -16px rgba(0, 0, 0, 0.12), 0px 2px 6px rgba(0, 0, 0, 0.06)',
        outline:
          // "0px 1px 0.5px 0px rgba(255 , 255, 255,0.15) inset, 0px 1.551px 1.201px 0px rgba(255, 255, 255, 0.10) inset, 1.15px 0px 1.551px 0px rgba(255, 255, 255, 0.20) inset",
          // 'inset 0.225px 0.98px 2.5px rgba(255, 255, 255, 0.15), inset 0px 0.8px 1.2px rgba(255, 255, 255, 0.10), inset 0.8px 0px 0.8px rgba(255, 255, 255, 0.15)',
          'inset 0.5px 0.8px 1.25px rgba(255, 255, 255, 0.125), inset 0px 0.8px 1.2px rgba(255, 255, 255, 0.10), inset 0.8px 0px 0.8px rgba(255, 255, 255, 0.15)',
        top: 'inset 0px 1px 1px rgba(255, 255, 255, 0.10)',
        'artifact-dark':
          '-0.8px -2.2px 2px rgba(255, 255, 255, 0.16), 1px -1px 4px rgba(255, 255, 255, 0.08)',
        artifact:
          '0px -1px 8px rgba(10, 10, 10, 0.12), -0.28px -0.25px 2px rgba(10, 10, 10, 0.1)',
        'inner-outline':
          'inset 0px -0.73px 0.73px rgba(255,255,255,0.59), inset 1.46px 2.92px 2.92px -0.73px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('tailwindcss-animate'),
    require('tailwind-scrollbar')({ nocompatible: true }),
  ],
} satisfies Config;

export default config;
