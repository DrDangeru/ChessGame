export type PieceColor = 'w' | 'b'

/** chess.js / FEN piece type letters */
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'

/** react-chessboard piece key, e.g. "wP", "bK" */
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

export const PIECE_SYMBOLS: Record<PieceKey, string> = {
  wP: '♙',
  wN: '♘',
  wB: '♗',
  wR: '♖',
  wQ: '♕',
  wK: '♔',
  bP: '♟',
  bN: '♞',
  bB: '♝',
  bR: '♜',
  bQ: '♛',
  bK: '♚',
}

export const ALL_PIECE_KEYS: readonly PieceKey[] = [
  'wP',
  'wN',
  'wB',
  'wR',
  'wQ',
  'wK',
  'bP',
  'bN',
  'bB',
  'bR',
  'bQ',
  'bK',
] as const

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

export function pieceLabel(piece: Piece): string {
  const side = piece.color === 'w' ? 'White' : 'Black'
  return `${side} ${PIECE_NAMES[piece.type]}`
}

export function isWhite(piece: Piece | PieceColor): boolean {
  const color = typeof piece === 'string' ? piece : piece.color
  return color === 'w'
}

/** Pieces a pawn may promote to (chess.js order: q, r, b, n). */
export type PromotionPiece = 'q' | 'r' | 'b' | 'n'

export const PROMOTION_PIECES: readonly PromotionPiece[] = ['q', 'r', 'b', 'n'] as const

export function isPromotionPiece(value: string): value is PromotionPiece {
  return (PROMOTION_PIECES as readonly string[]).includes(value)
}

export function isPromotionRank(color: PieceColor, rank: string): boolean {
  return (color === 'w' && rank === '8') || (color === 'b' && rank === '1')
}

export function oppositeColor(color: PieceColor): PieceColor {
  return color === 'w' ? 'b' : 'w'
}
