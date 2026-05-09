/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ['class'],
	content: [
		'./pages/**/*.{ts,tsx}',
		'./components/**/*.{ts,tsx}',
		'./app/**/*.{ts,tsx}',
		'./src/**/*.{ts,tsx}',
	],
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px',
			},
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: '#1A6B3A', // Vert Sénégal
					dark: '#145529',
					light: '#2D9B54',
					foreground: '#FFFFFF',
				},
				accent: {
					DEFAULT: '#C49A1A', // Or
					dark: '#A07F15',
					light: '#E5B82A',
					foreground: '#FFFFFF',
				},
				secondary: {
					DEFAULT: '#4A90E2',
					foreground: '#FFFFFF',
				},
				destructive: {
					DEFAULT: '#EF4444',
					foreground: '#FFFFFF',
				},
				muted: {
					DEFAULT: '#F5F5F5',
					foreground: '#737373',
				},
				popover: {
					DEFAULT: '#FFFFFF',
					foreground: '#1A1A1A',
				},
				card: {
					DEFAULT: '#FFFFFF',
					foreground: '#1A1A1A',
				},
				// TrafiSen specific colors
				senegal: {
					green: '#1A6B3A',
					gold: '#C49A1A',
					white: '#FFFFFF',
				},
				traffic: {
					fluide: '#22C55E',
					dense: '#F59E0B',
					bloque: '#EF4444',
					critique: '#DC2626',
				},
				badge: {
					bronze: '#CD7F32',
					silver: '#C0C0C0',
					gold: '#FFD700',
					platinum: '#E5E4E2',
				},
			},
			borderRadius: {
				lg: '0.75rem',
				md: '0.5rem',
				sm: '0.25rem',
			},
			keyframes: {
				'accordion-down': {
					from: { height: 0 },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: 0 },
				},
				'slide-in': {
					from: { opacity: 0, transform: 'translateY(-10px)' },
					to: { opacity: 1, transform: 'translateY(0)' },
				},
				'pulse-soft': {
					'0%, 100%': { opacity: 1 },
					'50%': { opacity: 0.7 },
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'slide-in': 'slide-in 0.3s ease-out',
				'pulse-soft': 'pulse-soft 2s infinite',
			},
			fontFamily: {
				sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
				mono: ['IBM Plex Mono', 'monospace'],
			},
		},
	},
	plugins: [require('tailwindcss-animate')],
}