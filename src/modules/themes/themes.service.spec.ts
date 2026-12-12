import { contrastRatio, assertThemeContrast } from './themes.service';

const GOOD = {
  primary: '#087FC4', primaryForeground: '#FFFFFF', accent: '#20B8D5',
  background: '#07162C', surface: '#0B1E3B', text: '#FFFFFF', muted: '#94A3B8',
  border: '#1E3557', success: '#22C55E', warning: '#F59E0B', danger: '#EF4444',
};

describe('theme contrast', () => {
  it('black on white is 21:1', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  });

  it('same colour is 1:1', () => {
    expect(contrastRatio('#087FC4', '#087FC4')).toBeCloseTo(1, 5);
  });

  it('accepts a passing palette', () => {
    expect(() => assertThemeContrast(GOOD)).not.toThrow();
  });

  it('rejects light text on light background', () => {
    expect(() => assertThemeContrast({ ...GOOD, text: '#E2E8F0', background: '#F8FAFC' })).toThrow(/WCAG AA/);
  });

  it('rejects a non-hex colour', () => {
    expect(() => assertThemeContrast({ ...GOOD, accent: 'cyan' })).toThrow(/6-digit hex/);
  });
});
