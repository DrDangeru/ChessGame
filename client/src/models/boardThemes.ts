export type BoardThemeId = 'ocean' | 'wood' | 'marble' | 'tournament'

export type SquareStyle = Record<string, string>

export type BoardTheme = {
  id: BoardThemeId
  label: string
  description: string
  lightSquare: SquareStyle
  darkSquare: SquareStyle
}

export const BOARD_THEMES: Record<BoardThemeId, BoardTheme> = {
  ocean: {
    id: 'ocean',
    label: 'Ocean',
    description: 'Cool blue & ice',
    lightSquare: { backgroundColor: '#e8eef7' },
    darkSquare: { backgroundColor: '#4a6fa5' },
  },
  wood: {
    id: 'wood',
    label: 'Wood',
    description: 'Classic maple & walnut',
    lightSquare: {
      backgroundColor: '#f0d9b5',
      backgroundImage:
        'linear-gradient(90deg, rgba(107,68,35,0.06) 0%, transparent 30%, transparent 70%, rgba(107,68,35,0.06) 100%)',
    },
    darkSquare: {
      backgroundColor: '#b58863',
      backgroundImage:
        'linear-gradient(90deg, rgba(58,33,20,0.15) 0%, transparent 30%, transparent 70%, rgba(58,33,20,0.15) 100%)',
    },
  },
  marble: {
    id: 'marble',
    label: 'Marble',
    description: 'Polished stone',
    lightSquare: {
      backgroundColor: '#eceff2',
      backgroundImage:
        'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.8) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(160,170,185,0.25) 0%, transparent 55%)',
    },
    darkSquare: {
      backgroundColor: '#7a8699',
      backgroundImage:
        'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.18) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(40,48,62,0.35) 0%, transparent 55%)',
    },
  },
  tournament: {
    id: 'tournament',
    label: 'Tournament',
    description: 'Green vinyl classic',
    lightSquare: { backgroundColor: '#eeeed2' },
    darkSquare: { backgroundColor: '#769656' },
  },
}

export const BOARD_THEME_LIST: BoardTheme[] = [
  BOARD_THEMES.ocean,
  BOARD_THEMES.wood,
  BOARD_THEMES.marble,
  BOARD_THEMES.tournament,
]

export const DEFAULT_BOARD_THEME: BoardThemeId = 'ocean'

export function isBoardThemeId(value: string): value is BoardThemeId {
  return value === 'ocean' || value === 'wood' || value === 'marble' || value === 'tournament'
}

export function getBoardTheme(id: BoardThemeId): BoardTheme {
  return BOARD_THEMES[id]
}
