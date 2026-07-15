import { useEffect } from 'react'
import { getChessEngine, syncChessEngine } from '../engine/chessEngine'

/**
 * Keeps the process-wide chess.js singleton in sync with the server FEN.
 * Syncs during render when fen changes, plus on effect for mount/edge cases.
 */
export function useChessEngine(fen: string) {
  syncChessEngine(fen)

  useEffect(() => {
    syncChessEngine(fen)
  }, [fen])

  return getChessEngine()
}
