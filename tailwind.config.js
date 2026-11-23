module.exports = {
  content: ['./index.html', './tests/**/*.html', './js/**/*.js'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        paper: {
          DEFAULT: '#f7f4ee',
          card: '#fdfbf7',
          raised: '#efe9df',
          hover: '#e6dfd3'
        },
        ink: {
          DEFAULT: '#1f1b16',
          secondary: '#5e554a',
          muted: '#7b7266'
        },
        carmim: {
          DEFAULT: '#881337',
          hover: '#6f0f2d',
          soft: '#f5e8ec'
        },
        moss: {
          DEFAULT: '#2f6f4e',
          soft: '#eaf3ee'
        },
        terracotta: {
          DEFAULT: '#a62b2b',
          soft: '#f8ebeb'
        }
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)'
      }
    }
  },
  plugins: []
};
