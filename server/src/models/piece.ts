export type PieceColor = 'w' | 'b'

export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'

export type PieceKey = `${PieceColor}${Uppercase<PieceType>}`

export type Piece = {
  type: PieceType
  color: PieceColor
}

export const PIECE_TYPES: readonly PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'] as const

export const PIECE_COLORS: readonly PieceColor[] = ['w', 'b'] as const

export const PIECE_NAMES: Record<PieceType, string> = {
  p: 'Pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
}

export function toPieceKey(color: PieceColor, type: PieceType): PieceKey {
  return `${color}${type.toUpperCase()}` as PieceKey
}

export function parsePieceKey(key: string): Piece | null {
  if (key.length !== 2) return null
  const color = key[0] as PieceColor
  const type = key[1].toLowerCase() as PieceType
  if (!PIECE_COLORS.includes(color) || !PIECE_TYPES.includes(type)) return null
  return { color, type }
}

export function isPromotionPiece(type: string): type is PieceType {
  return type === 'q' || type === 'r' || type === 'b' || type === 'n'
}

export function oppositeColor(color: PieceColor): PieceColor {
  return color === 'w' ? 'b' : 'w'
}
