import type { PieceColor } from './piece'

export type PieceThemeId = 'wood' | 'plastic' | 'metal'

export type PieceMaterial = {
  fillLight: string
  fillDark: string
  stroke: string
  highlight: string
  shadow: string
  gloss?: string
}

export type PieceTheme = {
  id: PieceThemeId
  label: string
  description: string
  white: PieceMaterial
  black: PieceMaterial
}

export const PIECE_THEMES: Record<PieceThemeId, PieceTheme> = {
  wood: {
    id: 'wood',
    label: 'Wood',
    description: 'Warm maple & walnut grain',
    white: {
      fillLight: '#f3e0b8',
      fillDark: '#d4a86a',
      stroke: '#6b4423',
      highlight: '#fff4dc',
      shadow: '#a67c52',
      gloss: '#ffffff55',
    },
    black: {
      fillLight: '#6b3f2a',
      fillDark: '#3a2114',
      stroke: '#1a0d08',
      highlight: '#8b5a3c',
      shadow: '#1a0d08',
      gloss: '#ffffff22',
    },
  },
  plastic: {
    id: 'plastic',
    label: 'Plastic',
    description: 'Shiny tournament set',
    white: {
      fillLight: '#ffffff',
      fillDark: '#e8eef8',
      stroke: '#7a8799',
      highlight: '#ffffff',
      shadow: '#b8c4d4',
      gloss: '#ffffffcc',
    },
    black: {
      fillLight: '#3d4555',
      fillDark: '#12161f',
      stroke: '#05070b',
      highlight: '#5a6578',
      shadow: '#000000',
      gloss: '#ffffff55',
    },
  },
  metal: {
    id: 'metal',
    label: 'Metal',
    description: 'Brushed steel & gunmetal',
    white: {
      fillLight: '#f0f3f7',
      fillDark: '#a8b4c4',
      stroke: '#4a5568',
      highlight: '#ffffff',
      shadow: '#6b7788',
      gloss: '#ffffffaa',
    },
    black: {
      fillLight: '#5a6578',
      fillDark: '#1a1f2a',
      stroke: '#0a0c10',
      highlight: '#8a96a8',
      shadow: '#000000',
      gloss: '#c0d0e088',
    },
  },
}

export const PIECE_THEME_LIST: PieceTheme[] = [
  PIECE_THEMES.wood,
  PIECE_THEMES.plastic,
  PIECE_THEMES.metal,
]

export const DEFAULT_PIECE_THEME: PieceThemeId = 'wood'

export function isPieceThemeId(value: string): value is PieceThemeId {
  return value === 'wood' || value === 'plastic' || value === 'metal'
}

export function getPieceTheme(id: PieceThemeId): PieceTheme {
  return PIECE_THEMES[id]
}

export function materialFor(theme: PieceTheme, color: PieceColor): PieceMaterial {
  return color === 'w' ? theme.white : theme.black
}
