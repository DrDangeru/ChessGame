import { Chess, type Square } from 'chess.js'
import type { PieceColor } from '../models/piece'

/** Single shared client-side rules engine. Sync from server FEN; never recreate per move. */
const engine = new Chess()

export function getChessEngine(): Chess {
  return engine
}

/** Keep the singleton aligned with the authoritative server position. */
export function syncChessEngine(fen: string): Chess {
  if (engine.fen() === fen) return engine
  try {
    engine.load(fen)
  } catch {
    engine.reset()
    try {
      engine.load(fen)
    } catch {
      // keep last valid position if FEN is unusable
    }
  }
  return engine
}

export function getPieceAt(square: string) {
  return engine.get(square as Square)
}

export function getLegalMoves(square: string) {
  return engine.moves({ square: square as Square, verbose: true })
}

export function isLegalDrop(
  from: string,
  to: string,
  promotion?: string,
): boolean {
  const moves = getLegalMoves(from)
  return moves.some((move) => {
    if (move.to !== to) return false
    if (promotion) return move.promotion === promotion
    return true
  })
}

export function canSelectSquare(square: string, myColor: PieceColor): boolean {
  const piece = getPieceAt(square)
  return Boolean(piece && piece.color === myColor)
}
