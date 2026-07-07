import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#0a0a0c',
          raised: '#121217',
          overlay: '#1a1a21',
          border: '#26262e',
          'border-strong': '#34343e',
        },
        ink: {
          DEFAULT: '#e7e7ea',
          muted: '#9b9ba4',
          faint: '#5f5f6a',
        },
        accent: {
          DEFAULT: '#7c8cf8',
          dim: '#4a55a8',
        },
        pos: '#3fb27f',
        neg: '#e5636c',
        warn: '#d9a13b',
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
    },
  },
  plugins: [],
};

export default config;
