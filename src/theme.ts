export const COLOR_THEMES = ['orange', 'blue', 'green'] as const;
export type ColorTheme = (typeof COLOR_THEMES)[number];
export type ThemeMode = 'dark' | 'light';

export const DEFAULT_COLOR_THEME: ColorTheme = 'blue';
export const PORTFOLIO_URL = 'https://vrosk-z.github.io/';

export function isColorTheme(value: string | null | undefined): value is ColorTheme {
  return value === 'orange' || value === 'blue' || value === 'green';
}

export function nextColorTheme(color: ColorTheme): ColorTheme {
  switch (color) {
    case 'orange':
      return 'blue';
    case 'blue':
      return 'green';
    case 'green':
      return 'orange';
  }
}

export function parseColorThemeHash(hash: string): ColorTheme | null {
  const value = hash.replace(/^#/, '').trim().toLowerCase();
  return isColorTheme(value) ? value : null;
}

export function portfolioUrl(color: ColorTheme): string {
  return `${PORTFOLIO_URL}#${color}`;
}

export interface ThemeTokens {
  canvas: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  surfaceHover: string;
  surfaceActive: string;
  ink: string;
  inkSecondary: string;
  inkMuted: string;
  divider: string;
  accent: string;
  accentHover: string;
  accentActive: string;
  accentInk: string;
  accentSoft: string;
  statusOk: string;
  statusOkBg: string;
  statusWarn: string;
  statusLow: string;
  statusErr: string;
  statusErrBg: string;
  codeBg: string;
  codeText: string;
  swatchOrange: string;
  swatchBlue: string;
  swatchGreen: string;
  topbarBg: string;
  mapBg: string;
  mapRoad: string;
  mapRoadMuted: string;
  mapBlock: string;
}

export type ThemeTokenMap = Record<ColorTheme, Record<ThemeMode, ThemeTokens>>;

export const THEME_TOKENS: ThemeTokenMap = {
  orange: {
    dark: {
      canvas: '#17130f',
      surface: '#211b16',
      surfaceElevated: '#2b221d',
      surfaceMuted: '#352a24',
      surfaceHover: '#3c312a',
      surfaceActive: '#4b4039',
      ink: '#f4eee7',
      inkSecondary: '#c5b8ab',
      inkMuted: '#a7988d',
      divider: 'rgba(244, 238, 231, 0.08)',
      accent: '#e48854',
      accentHover: '#f0a174',
      accentActive: '#cd7a4c',
      accentInk: '#17130f',
      accentSoft: 'rgba(228, 136, 84, 0.16)',
      statusOk: '#6bb990',
      statusOkBg: 'rgba(107, 185, 144, 0.14)',
      statusWarn: '#dba75c',
      statusLow: '#e8d06a',
      statusErr: '#e88090',
      statusErrBg: 'rgba(232, 128, 144, 0.14)',
      codeBg: '#1c1714',
      codeText: '#e8e0d5',
      swatchOrange: '#e48854',
      swatchBlue: '#72a6d8',
      swatchGreen: '#4cbb83',
      topbarBg: '#100d0a',
      mapBg: '#211b16',
      mapRoad: '#352a24',
      mapRoadMuted: '#2b221d',
      mapBlock: '#4b4039',
    },
    light: {
      canvas: '#f7f3ec',
      surface: '#f1eae2',
      surfaceElevated: '#fdfbf8',
      surfaceMuted: '#e8ded1',
      surfaceHover: '#e1d7c9',
      surfaceActive: '#d5cbbe',
      ink: '#1d1712',
      inkSecondary: '#504135',
      inkMuted: '#685a4e',
      divider: 'rgba(29, 23, 18, 0.08)',
      accent: '#9d471b',
      accentHover: '#853a12',
      accentActive: '#813a16',
      accentInk: '#fdfbf8',
      accentSoft: 'rgba(157, 71, 27, 0.11)',
      statusOk: '#2b6847',
      statusOkBg: 'rgba(43, 104, 71, 0.1)',
      statusWarn: '#885717',
      statusLow: '#6b5600',
      statusErr: '#8f2135',
      statusErrBg: 'rgba(143, 33, 53, 0.1)',
      codeBg: '#e8ded1',
      codeText: '#2a2520',
      swatchOrange: '#9d471b',
      swatchBlue: '#1f4f78',
      swatchGreen: '#215f42',
      topbarBg: '#f1eae2',
      mapBg: '#e8ded1',
      mapRoad: '#fdfbf8',
      mapRoadMuted: '#e1d7c9',
      mapBlock: '#d5cbbe',
    },
  },
  blue: {
    dark: {
      canvas: '#0e1114',
      surface: '#161a1f',
      surfaceElevated: '#1e2329',
      surfaceMuted: '#262c34',
      surfaceHover: '#2b313b',
      surfaceActive: '#3b414a',
      ink: '#f1f4f7',
      inkSecondary: '#b3bcc8',
      inkMuted: '#909aa8',
      divider: 'rgba(241, 244, 247, 0.08)',
      accent: '#72a6d8',
      accentHover: '#8bb7e2',
      accentActive: '#6795c2',
      accentInk: '#0e1114',
      accentSoft: 'rgba(114, 166, 216, 0.16)',
      statusOk: '#6bbc9c',
      statusOkBg: 'rgba(107, 188, 156, 0.14)',
      statusWarn: '#daa85d',
      statusLow: '#e8d06a',
      statusErr: '#e3848c',
      statusErrBg: 'rgba(227, 132, 140, 0.14)',
      codeBg: '#12161a',
      codeText: '#dfe5ec',
      swatchOrange: '#e48854',
      swatchBlue: '#72a6d8',
      swatchGreen: '#4cbb83',
      topbarBg: '#0a0c0e',
      mapBg: '#161a1f',
      mapRoad: '#262c34',
      mapRoadMuted: '#1e2329',
      mapBlock: '#3b414a',
    },
    light: {
      canvas: '#f2f3f5',
      surface: '#e9ebef',
      surfaceElevated: '#fbfbfd',
      surfaceMuted: '#e0e3e8',
      surfaceHover: '#d5d9e0',
      surfaceActive: '#c9cdd4',
      ink: '#14181d',
      inkSecondary: '#464e59',
      inkMuted: '#525b67',
      divider: 'rgba(20, 24, 29, 0.08)',
      accent: '#1f4f78',
      accentHover: '#173e60',
      accentActive: '#194162',
      accentInk: '#fbfbfd',
      accentSoft: 'rgba(31, 79, 120, 0.11)',
      statusOk: '#24664d',
      statusOkBg: 'rgba(36, 102, 77, 0.1)',
      statusWarn: '#835a17',
      statusLow: '#6b5600',
      statusErr: '#9b2f37',
      statusErrBg: 'rgba(155, 47, 55, 0.1)',
      codeBg: '#e0e3e8',
      codeText: '#20262d',
      swatchOrange: '#9d471b',
      swatchBlue: '#1f4f78',
      swatchGreen: '#215f42',
      topbarBg: '#e9ebef',
      mapBg: '#e0e3e8',
      mapRoad: '#fbfbfd',
      mapRoadMuted: '#d5d9e0',
      mapBlock: '#c9cdd4',
    },
  },
  green: {
    dark: {
      canvas: '#0e1410',
      surface: '#151d18',
      surfaceElevated: '#1d2720',
      surfaceMuted: '#253229',
      surfaceHover: '#2b3930',
      surfaceActive: '#3b483f',
      ink: '#eef4ef',
      inkSecondary: '#b4c0b8',
      inkMuted: '#93a198',
      divider: 'rgba(238, 244, 239, 0.08)',
      accent: '#4cbb83',
      accentHover: '#67cb98',
      accentActive: '#44a876',
      accentInk: '#0e1410',
      accentSoft: 'rgba(76, 187, 131, 0.16)',
      statusOk: '#5ec393',
      statusOkBg: 'rgba(94, 195, 147, 0.14)',
      statusWarn: '#daa85d',
      statusLow: '#e8d06a',
      statusErr: '#e4837d',
      statusErrBg: 'rgba(228, 131, 125, 0.14)',
      codeBg: '#111814',
      codeText: '#dfe8e2',
      swatchOrange: '#e48854',
      swatchBlue: '#72a6d8',
      swatchGreen: '#4cbb83',
      topbarBg: '#0a0e0b',
      mapBg: '#151d18',
      mapRoad: '#253229',
      mapRoadMuted: '#1d2720',
      mapBlock: '#3b483f',
    },
    light: {
      canvas: '#f2f5f1',
      surface: '#e8ede8',
      surfaceElevated: '#fbfcfa',
      surfaceMuted: '#dfe5df',
      surfaceHover: '#d4dcd5',
      surfaceActive: '#c8d0c9',
      ink: '#121813',
      inkSecondary: '#3d4942',
      inkMuted: '#55625a',
      divider: 'rgba(18, 24, 19, 0.08)',
      accent: '#215f42',
      accentHover: '#184b33',
      accentActive: '#1b4e36',
      accentInk: '#fcfbf8',
      accentSoft: 'rgba(33, 95, 66, 0.11)',
      statusOk: '#1b6348',
      statusOkBg: 'rgba(27, 99, 72, 0.1)',
      statusWarn: '#855918',
      statusLow: '#6b5600',
      statusErr: '#9b3430',
      statusErrBg: 'rgba(155, 52, 48, 0.1)',
      codeBg: '#dfe5df',
      codeText: '#1d2620',
      swatchOrange: '#9d471b',
      swatchBlue: '#1f4f78',
      swatchGreen: '#215f42',
      topbarBg: '#e8ede8',
      mapBg: '#dfe5df',
      mapRoad: '#fbfcfa',
      mapRoadMuted: '#d4dcd5',
      mapBlock: '#c8d0c9',
    },
  },
};

export function themeCanvas(color: ColorTheme, mode: ThemeMode): string {
  return THEME_TOKENS[color][mode].canvas;
}
