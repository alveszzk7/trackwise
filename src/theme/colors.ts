/**
 * Paleta Trackwise — navy + indigo + âmbar, com semânticos.
 * Definida para tema claro e escuro. O provedor de tema (ThemeContext)
 * escolhe o conjunto conforme a preferência do usuário / sistema.
 */

export const palette = {
  light: {
    // marca
    navy: '#0B1E3F',
    primary: '#3355FF',
    primarySoft: '#E7ECFF',
    amber: '#FFB020',
    amberSoft: '#FFF3DC',
    // superfícies
    bg: '#F4F6FB',
    surface: '#FFFFFF',
    surface2: '#F7F9FE',
    line: '#E6EAF3',
    // texto
    text: '#0B1E3F',
    muted: '#6A7793',
    muted2: '#9AA6BF',
    // semânticos
    good: '#12B76A',
    goodSoft: '#E4F7EE',
    bad: '#F04438',
    badSoft: '#FDECEB',
    // gradientes
    heroFrom: '#12295A',
    heroTo: '#2B52C0',
    m2mFrom: '#08351F',
    m2mTo: '#0E7A45',
  },
  dark: {
    navy: '#0B1E3F',
    primary: '#5B78FF',
    primarySoft: '#1A2547',
    amber: '#FFB020',
    amberSoft: '#2C2410',
    bg: '#05070D',
    surface: '#101728',
    surface2: '#0C1322',
    line: '#20293E',
    // Tons de texto quentes (branco-marfim) para leitura confortável no escuro.
    // Contraste sobre os cartões (surface): 15,5 · 10,4 · 6,7 — todos acima do
    // mínimo WCAG AA (4,5:1). O muted2 antigo ficava em 4,0:1.
    text: '#F4EEE3',
    muted: '#CDC5B8',
    muted2: '#A69E92',
    good: '#2FD98A',
    goodSoft: '#0E2A1E',
    bad: '#FF6B60',
    badSoft: '#2C1514',
    heroFrom: '#12295A',
    heroTo: '#2B52C0',
    m2mFrom: '#08351F',
    m2mTo: '#0E7A45',
  },
};

export type ColorScheme = typeof palette.light;
