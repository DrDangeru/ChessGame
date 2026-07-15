import { useCallback, useEffect, useState } from 'react'
import {
  DEFAULT_BOARD_THEME,
  isBoardThemeId,
  type BoardThemeId,
} from '../models/boardThemes'
import {
  DEFAULT_PIECE_THEME,
  isPieceThemeId,
  type PieceThemeId,
} from '../models/themes'

function readStored<T>(
  storageKey: string,
  isValid: (value: string) => boolean,
  fallback: T,
): T {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw && isValid(raw)) return raw as T
  } catch {
    // ignore
  }
  return fallback
}

export function usePieceTheme() {
  const [themeId, setThemeIdState] = useState<PieceThemeId>(() =>
    readStored('chess.pieceTheme', isPieceThemeId, DEFAULT_PIECE_THEME),
  )

  useEffect(() => {
    try {
      localStorage.setItem('chess.pieceTheme', themeId)
    } catch {
      // ignore
    }
  }, [themeId])

  const setThemeId = useCallback((id: PieceThemeId) => {
    setThemeIdState(id)
  }, [])

  return { themeId, setThemeId }
}

export function useBoardTheme() {
  const [boardThemeId, setBoardThemeIdState] = useState<BoardThemeId>(() =>
    readStored('chess.boardTheme', isBoardThemeId, DEFAULT_BOARD_THEME),
  )

  useEffect(() => {
    try {
      localStorage.setItem('chess.boardTheme', boardThemeId)
    } catch {
      // ignore
    }
  }, [boardThemeId])

  const setBoardThemeId = useCallback((id: BoardThemeId) => {
    setBoardThemeIdState(id)
  }, [])

  return { boardThemeId, setBoardThemeId }
}
