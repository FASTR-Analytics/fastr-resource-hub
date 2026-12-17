/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        // Titles (GFF 2026 brand)
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // GFF 2026 palette (gff-branding-guidelines-2026). Names kept so
        // existing utilities re-skin without edits.
        fastr: {
          primary: '#0A544F',        // Logo Green: primary actions, selection
          'primary-dark': '#00413C', // Deep Green: header, hover
          'primary-light': '#13706A',
          secondary: '#1FA29C',      // Teal: focus, progress (not for text on white)
          'secondary-light': '#4DB8B3',
          accent: '#21568C',         // Blue: links, secondary emphasis
          'accent-light': '#91C2E8', // Sky, decorative only
          light: '#E8F4F3',          // Selected rows, light fills
          'light-warm': '#FEF7F1',   // Tone: page ground
          ink: '#002A27',            // Text on teal or lime
          rule: '#E6DDD3',           // 1px rules on Tone
        },
      },
      // Design-system type scale (Inter, web surface)
      fontSize: {
        display:   ['30px', { lineHeight: '1.2',  fontWeight: '700' }],
        h1:        ['24px', { lineHeight: '1.3',  fontWeight: '700' }],
        h2:        ['20px', { lineHeight: '1.35', fontWeight: '600' }],
        h3:        ['17px', { lineHeight: '1.4',  fontWeight: '600' }],
        body:      ['15px', { lineHeight: '1.5',  fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '1.5',  fontWeight: '400' }],
        caption:   ['12px', { lineHeight: '1.4',  fontWeight: '500' }],
      },
      // Additive radii; Tailwind defaults preserved
      // Nearly square corners everywhere (GFF look). rounded-full stays
      // round only for true circles; labels and chips use it too, so they
      // are listed in index.css.
      borderRadius: {
        xs: '2px',
        sm: '2px',
        DEFAULT: '2px',
        md: '2px',
        lg: '3px',
        xl: '3px',
        '2xl': '4px',
        '3xl': '4px',
        pill: '2px',
      },
      // Additive shadows; defaults preserved
      // Flat panes: cards are a 1px rule, not a shadow. Only overlays lift.
      boxShadow: {
        card: '0 0 0 1px #E6DDD3',
        'card-hover': '0 0 0 1px #C9BFB4',
        elevated: '0 12px 32px rgba(0,40,36,.16)',
      },
      ringColor: {
        focus: '#1FA29C',
      },
    },
  },
  plugins: [],
}
