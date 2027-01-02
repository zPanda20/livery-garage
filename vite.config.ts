import { defineConfig } from 'vite';

/** Relative addresses, so the built page works in GitHub Pages' /livery-garage/ folder. */
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 1200, rolldownOptions: { input: ['index.html', 'studio.html', 'hall.html', 'garage.html', 'class-1.html', 'lmp900.html', 'lmp1.html', 'hypercar.html', 'gt1.html', 'gte.html', 'gt3.html', 'single-seater.html', 'gp2.html', 'r500.html', 'stock-car.html', 'voltx.html', 'helmets.html', 'trophies.html', 'grid.html', 'teams.html', 'team.html'] } } });
