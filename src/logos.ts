/** The teams' logos in the team hub: the team's own from `assets/logos/`, else the maker's badge for a factory team, else the one in its game. */
import type { Team } from './teams';

const own = import.meta.glob<string>('../assets/logos/*.webp', { eager: true, query: '?url&no-inline', import: 'default' });
const badges = import.meta.glob<string>('../assets/class-1/badges/*.png', { eager: true, query: '?url&no-inline', import: 'default' });

/** Factory teams that go by their maker's badge: its file in `assets/class-1/badges/`. */
const FACTORY: Record<string, string> = {
  'alfa-corse': 'alfa-romeo', 'alpine-racing': 'alpine', 'bmw-works-racing': 'bmw', 'byd-racing': 'byd', 'citroen-racing': 'citroen', 'cupra-racing': 'cupra', 'dacia-racing': 'dacia',
  'dodge-motorsports': 'dodge-viper', 'ford-performance-racing': 'ford', 'jaguar-racing': 'jaguar', 'kia-racing': 'kia', 'lamborghini-squadra-corse': 'lamborghini', 'lexus-racing': 'lexus',
  'lotus-racing': 'lotus', 'lynk-co-racing': 'lynk-co', 'maserati-corse': 'maserati', 'mclaren-racing': 'mclaren', 'mg-works': 'mg',
  'mitsubishi-motorsports': 'mitsubishi', 'peugeot-sport': 'peugeot', 'polestar-factory-racing': 'polestar', 'porsche-motorsport': 'porsche', 'renault-racing': 'renault',
  'scuderia-ferrari-works-racing': 'ferrari', 'subaru-world-racing': 'subaru', 'volkswagen-motorsport': 'volkswagen', 'volvo-motorsport': 'volvo', 'wuling-racing': 'wuling',
};

/** The logo in a list, or an empty list if the team has none. The team's name is always beside it, so it needs no text of its own. */
export function logoOf({ id, gameLogo }: Team): HTMLElement[] {
  const image = (src: string, className = 'logo') => Object.assign(new Image(), { src, className, alt: '', loading: 'lazy' });
  const pair = (light: string, dark: string) => {
    const picture = document.createElement('picture');
    const img = image(light);
    // A game may not have one after all.
    img.onerror = () => picture.remove();
    picture.append(Object.assign(document.createElement('source'), { srcset: dark, media: '(prefers-color-scheme: dark)' }), img);
    return [picture];
  };
  const file = (on: string) => own[`../assets/logos/${id}-on-${on}.webp`];
  if (file('light')) return pair(file('light'), file('dark'));
  // Before the game's: Mitsubishi and Alfa Romeo go by another team's name and logo there.
  if (FACTORY[id]) return [image(badges[`../assets/class-1/badges/${FACTORY[id]}.png`], 'logo on-tile')];
  return gameLogo ? pair(`${gameLogo}-on-light.svg`, `${gameLogo}-on-dark.svg`) : [];
}
