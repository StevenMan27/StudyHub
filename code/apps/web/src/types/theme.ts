export type ThemeId =
  | 'glacier-light'
  | 'alabaster-pure'
  | 'emerald-botanical'
  | 'rose-quartz'
  | 'teal-ocean'
  | 'lavender-mist'
  | 'nordic-slate'
  | 'matcha-cream'
  | 'sky-mint'
  | 'pearl-lilac'
  | 'amber-sunlight'
  | 'terracotta-clay'
  | 'coral-dusk'
  | 'peach-horizon'
  | 'midnight-azure'
  | 'obsidian-noir'
  | 'deep-forest'
  | 'crimson-velvet'
  | 'indigo-dusk'
  | 'abyssal-teal'
  | 'espresso-roast'
  | 'plum-velvet'
  | 'moss-night'
  | 'steel-carbon';

export type ColorMode = 'light' | 'dark';
export type ThemeMood = 'light' | 'sunset' | 'dark';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  tagline: string;
  mode: ColorMode;
  mood: ThemeMood;
  group: 'base' | 'monochrome' | 'editorial';
  themeColorMeta: string;
  shikiTheme: 'github-light' | 'github-dark-dimmed';
  swatches: [string, string, string];
}
