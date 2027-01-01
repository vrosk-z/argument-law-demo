import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  COLOR_THEMES,
  DEFAULT_COLOR_THEME,
  THEME_TOKENS,
  isColorTheme,
  parseColorThemeHash,
  portfolioUrl,
  type ThemeTokens,
} from '../src/theme';

const css = readFileSync(join(import.meta.dir, '..', 'public/css/styles.css'), 'utf8');

const CSS_VARIABLES: [keyof ThemeTokens, string][] = [
  ['canvas', '--canvas'],
  ['surface', '--surface'],
  ['surfaceElevated', '--surface-elevated'],
  ['surfaceMuted', '--surface-muted'],
  ['surfaceHover', '--surface-hover'],
  ['surfaceActive', '--surface-active'],
  ['ink', '--ink'],
  ['inkSecondary', '--ink-secondary'],
  ['inkMuted', '--ink-muted'],
  ['divider', '--divider'],
  ['accent', '--accent'],
  ['accentHover', '--accent-hover'],
  ['accentActive', '--accent-active'],
  ['accentInk', '--accent-ink'],
  ['accentSoft', '--accent-soft'],
  ['statusOk', '--status-ok'],
  ['statusOkBg', '--status-ok-bg'],
  ['statusWarn', '--status-warn'],
  ['statusLow', '--status-low'],
  ['statusErr', '--status-err'],
  ['statusErrBg', '--status-err-bg'],
  ['codeBg', '--code-bg'],
  ['codeText', '--code-text'],
  ['swatchOrange', '--swatch-orange'],
  ['swatchBlue', '--swatch-blue'],
  ['swatchGreen', '--swatch-green'],
  ['topbarBg', '--topbar-bg'],
  ['mapBg', '--map-bg'],
  ['mapRoad', '--map-road'],
  ['mapRoadMuted', '--map-road-muted'],
  ['mapBlock', '--map-block'],
];

function extractBlock(source: string, pattern: RegExp): string {
  const match = pattern.exec(source);
  if (!match) throw new Error(`Missing CSS block matching ${pattern}`);
  const open = match.index + match[0].length - 1;
  let depth = 0;
  for (let index = open; index < source.length; index += 1) {
    const char = source[index];
    if (char === '{') depth += 1;
    if (char === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(open + 1, index);
    }
  }
  throw new Error(`Unclosed CSS block matching ${pattern}`);
}

function parseDeclarations(block: string): Map<string, string> {
  const declarations = new Map<string, string>();
  for (const match of block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    const name = match[1];
    const value = match[2];
    if (name && value) declarations.set(name, value.trim());
  }
  return declarations;
}

function expectBlockTokens(selectorPattern: RegExp, tokens: ThemeTokens): void {
  const declarations = parseDeclarations(extractBlock(css, selectorPattern));
  for (const [key, cssVariable] of CSS_VARIABLES) {
    expect(declarations.get(cssVariable)).toBe(tokens[key]);
  }
}

interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

function parseColor(value: string): Rgba {
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (hex?.[1]) {
    const digits = hex[1];
    return {
      r: Number.parseInt(digits.slice(0, 2), 16),
      g: Number.parseInt(digits.slice(2, 4), 16),
      b: Number.parseInt(digits.slice(4, 6), 16),
      a: 1,
    };
  }
  const rgba = /^rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)$/i.exec(value);
  if (rgba) {
    return {
      r: Number(rgba[1]),
      g: Number(rgba[2]),
      b: Number(rgba[3]),
      a: Number(rgba[4]),
    };
  }
  throw new Error(`Unsupported color value: ${value}`);
}

function composite(foreground: string, background: string): Rgba {
  const fg = parseColor(foreground);
  const bg = parseColor(background);
  if (bg.a !== 1) throw new Error('Background must be opaque');
  return {
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  };
}

function luminance(color: Rgba): number {
  const channel = (value: number): number => {
    const normalized = value / 255;
    return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
}

function contrast(foreground: string | Rgba, background: string | Rgba): number {
  const fg = typeof foreground === 'string' ? parseColor(foreground) : foreground;
  const bg = typeof background === 'string' ? parseColor(background) : background;
  const first = luminance(fg);
  const second = luminance(bg);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

describe('theme helpers', () => {
  test('default color is blue and palettes are closed set', () => {
    expect(DEFAULT_COLOR_THEME).toBe('blue');
    expect([...COLOR_THEMES]).toEqual(['orange', 'blue', 'green']);
    expect(isColorTheme('orange')).toBe(true);
    expect(isColorTheme('purple')).toBe(false);
    expect(isColorTheme(null)).toBe(false);
  });

  test('hash parser is case-insensitive and ignores unknown values', () => {
    expect(parseColorThemeHash('#blue')).toBe('blue');
    expect(parseColorThemeHash('#GREEN')).toBe('green');
    expect(parseColorThemeHash('Orange')).toBe('orange');
    expect(parseColorThemeHash('#blue?x')).toBeNull();
    expect(parseColorThemeHash('#consult')).toBeNull();
    expect(parseColorThemeHash('')).toBeNull();
  });

  test('portfolio link carries the active color theme', () => {
    expect(portfolioUrl('blue')).toBe('https://vrosk-z.github.io/#blue');
    expect(portfolioUrl('orange')).toBe('https://vrosk-z.github.io/#orange');
    expect(portfolioUrl('green')).toBe('https://vrosk-z.github.io/#green');
  });
});

describe('stylesheet palette tokens', () => {
  test('dark palette blocks match canonical tokens', () => {
    expectBlockTokens(
      /:root,\s*html\[data-theme='dark'\],\s*html\[data-theme='auto'\]\s*\{/,
      THEME_TOKENS.orange.dark,
    );
    expectBlockTokens(
      /html\[data-theme='dark'\]\[data-color='blue'\],\s*html\[data-theme='auto'\]\[data-color='blue'\]\s*\{/,
      THEME_TOKENS.blue.dark,
    );
    expectBlockTokens(
      /html\[data-theme='dark'\]\[data-color='green'\],\s*html\[data-theme='auto'\]\[data-color='green'\]\s*\{/,
      THEME_TOKENS.green.dark,
    );
  });

  test('light palette blocks match canonical tokens', () => {
    expectBlockTokens(/^html\[data-theme='light'\]\s*\{/m, THEME_TOKENS.orange.light);
    expectBlockTokens(
      /^html\[data-theme='light'\]\[data-color='blue'\]\s*\{/m,
      THEME_TOKENS.blue.light,
    );
    expectBlockTokens(
      /^html\[data-theme='light'\]\[data-color='green'\]\s*\{/m,
      THEME_TOKENS.green.light,
    );
  });

  test('auto palettes resolve to light tokens under prefers-color-scheme: light', () => {
    const mediaBody = extractBlock(css, /@media \(prefers-color-scheme: light\)\s*\{/);
    const blocks: [RegExp, ThemeTokens][] = [
      [/html\[data-theme='auto'\]\s*\{/, THEME_TOKENS.orange.light],
      [/html\[data-theme='auto'\]\[data-color='blue'\]\s*\{/, THEME_TOKENS.blue.light],
      [/html\[data-theme='auto'\]\[data-color='green'\]\s*\{/, THEME_TOKENS.green.light],
    ];
    for (const [pattern, tokens] of blocks) {
      const declarations = parseDeclarations(extractBlock(mediaBody, pattern));
      for (const [key, cssVariable] of CSS_VARIABLES) {
        expect(declarations.get(cssVariable)).toBe(tokens[key]);
      }
    }
    expect(extractBlock(mediaBody, /html\[data-theme='auto'\]\s*\{/)).toContain(
      'color-scheme: light',
    );
  });
});

describe('palette contrast (3 themes x dark/light)', () => {
  const surfaceBackgrounds: (keyof ThemeTokens)[] = [
    'canvas',
    'surface',
    'surfaceElevated',
    'surfaceMuted',
    'surfaceHover',
    'topbarBg',
  ];

  for (const color of COLOR_THEMES) {
    for (const mode of ['dark', 'light'] as const) {
      test(`${color} ${mode} meets WCAG AA for all UI pairs`, () => {
        const tokens = THEME_TOKENS[color][mode];
        const minimums: [string, string, number][] = [];

        for (const textRole of ['ink', 'inkSecondary', 'inkMuted'] as const) {
          for (const background of surfaceBackgrounds) {
            const ratio = contrast(tokens[textRole], tokens[background]);
            expect(ratio).toBeGreaterThanOrEqual(4.5);
            minimums.push([textRole, background, ratio]);
          }
        }
        expect(contrast(tokens.ink, tokens.surfaceActive)).toBeGreaterThanOrEqual(4.5);
        for (const background of [
          'canvas',
          'surface',
          'surfaceElevated',
          'surfaceMuted',
        ] as const) {
          expect(contrast(tokens.accent, tokens[background])).toBeGreaterThanOrEqual(4.5);
        }
        for (const background of ['accent', 'accentHover', 'accentActive'] as const) {
          expect(contrast(tokens.accentInk, tokens[background])).toBeGreaterThanOrEqual(4.5);
        }
        for (const statusRole of ['statusOk', 'statusWarn', 'statusLow', 'statusErr'] as const) {
          for (const background of ['canvas', 'surface', 'surfaceElevated'] as const) {
            expect(contrast(tokens[statusRole], tokens[background])).toBeGreaterThanOrEqual(4.5);
          }
        }
        expect(contrast(tokens.codeText, tokens.codeBg)).toBeGreaterThanOrEqual(4.5);

        for (const status of ['statusOk', 'statusErr'] as const) {
          const bgKey = status === 'statusOk' ? 'statusOkBg' : 'statusErrBg';
          for (const background of ['canvas', 'surface', 'surfaceElevated'] as const) {
            const blended = composite(tokens[bgKey], tokens[background]);
            expect(contrast(tokens[status], blended)).toBeGreaterThanOrEqual(4.5);
            expect(contrast(tokens.ink, blended)).toBeGreaterThanOrEqual(4.5);
          }
        }

        expect(contrast(tokens.accent, tokens.mapBg)).toBeGreaterThanOrEqual(3);
        for (const mapRole of ['mapRoad', 'mapRoadMuted', 'mapBlock'] as const) {
          expect(tokens[mapRole]).not.toBe(tokens.mapBg);
          expect(contrast(tokens[mapRole], tokens.mapBg)).toBeGreaterThanOrEqual(1.05);
        }
        expect(contrast(tokens.mapBlock, tokens.mapBg)).toBeGreaterThanOrEqual(1.15);

        const worst = minimums.reduce((current, item) => (item[2] < current[2] ? item : current));
        expect(worst[2]).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});

describe('theme control stylesheet rules', () => {
  test('language toggle matches single soft-square button without loading dim', () => {
    expect(css).not.toContain('is-lang-loading');
    expect(css).not.toContain('theme-toggle__');
    expect(css).not.toContain('lang-switch__sep');
    expect(css).not.toContain('.color-switch');
    expect(extractBlock(css, /^\.lang-toggle\s*\{/m)).toContain('font-family: var(--font-mono)');
    expect(extractBlock(css, /^\.lang-toggle:hover \.lang-code,/m)).toContain(
      'transform: scale(1.1)',
    );
  });

  test('header controls are hidden with zero gap and container radii are sharp', () => {
    const controlsBlocks = [...css.matchAll(/\.header-controls\s*\{([^}]*)\}/g)];
    expect(controlsBlocks.length).toBeGreaterThan(0);
    expect(controlsBlocks[0]?.[1]).toContain('display: none');
    for (const block of controlsBlocks) {
      for (const gap of block[1]?.matchAll(/gap\s*:\s*([^;]+);/g) ?? []) {
        expect(gap[1]?.trim()).toBe('0');
      }
    }

    const rootRadii = extractBlock(css, /^:root\s*\{(?=\s*--brand-text)/m);
    expect(rootRadii).toContain('--radius-sm: 0px');
    expect(rootRadii).toContain('--radius-md: 0px');
    expect(rootRadii).toContain('--radius-lg: 0px');
  });

  test('color swatches and polarity dot follow the canonical geometry', () => {
    const swatch = extractBlock(css, /^\.color-swatch\s*\{(?=\s*display:\s*inline-flex)/m);
    expect(swatch).toContain('width: 32px');
    expect(swatch).toContain('height: 32px');
    expect(swatch).toContain('border: 0');
    expect(swatch).toContain('border-radius: var(--radius-sm)');
    expect(extractBlock(css, /^\.color-swatch:hover\s*\{/m)).toContain(
      'background: var(--surface)',
    );
    expect(extractBlock(css, /^\.color-dot\s*\{/m)).toContain('width: 12px');
    expect(extractBlock(css, /^\.color-dot\s*\{/m)).toContain('height: 12px');
    expect(extractBlock(css, /^\.color-dot\s*\{/m)).toContain('border-radius: 50%');
    expect(extractBlock(css, /^\.theme-toggle:hover \.color-dot\s*\{/m)).toContain(
      'transform: scale(1.3)',
    );
    expect(extractBlock(css, /^\.theme-dot\s*\{/m)).toContain('background-color: var(--ink)');
  });

  test('placeholders use full-opacity muted ink', () => {
    const match = /\.field input::placeholder,\s*\.field textarea::placeholder\s*\{([^}]*)\}/.exec(
      css,
    );
    expect(match).not.toBeNull();
    const body = match?.[1] ?? '';
    expect(body).toContain('color: var(--ink-muted)');
    expect(body).not.toContain('opacity');
  });

  test('checkboxes use tonal/accent fills without a checkmark glyph', () => {
    expect(css).not.toContain('checkbox__box::after');
    expect(css).not.toContain('rotate(40deg)');
    expect(extractBlock(css, /^\.checkbox input:checked \+ \.checkbox__box\s*\{/m)).toContain(
      'background: var(--accent)',
    );
    expect(
      extractBlock(css, /^\.checkbox input\[aria-invalid='true'\] \+ \.checkbox__box\s*\{/m),
    ).toContain('background: var(--status-err-bg)');
    expect(extractBlock(css, /^\.checkbox input:focus-visible \+ \.checkbox__box\s*\{/m)).toContain(
      'outline: 2px solid var(--accent)',
    );
  });
});
