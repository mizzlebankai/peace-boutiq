tailwind.config = {
      theme: {
        extend: {
          colors: {
            royal: {
              DEFAULT: '#0D0C0A',
              light: '#1C1915',
              dark: '#0D0C0A',
              deep: '#0D0C0A'
            },
            sun: {
              DEFAULT: '#C9A24B',
              dark: '#B38C3A',
              soft: '#FAF7F1'
            },
            lavender: {
              bg: '#FAF7F1',
              card: '#E5DDD0'
            },
            slateInk: '#17130B'
          },
          fontFamily: {
            display: ['"Outfit"', 'sans-serif'],
            sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif']
          },
          boxShadow: {
            'royal-glow': 'none',
            'gold-glow': 'none',
            'soft-card': 'none'
          }
        }
      }
    }