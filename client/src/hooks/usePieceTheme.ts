import { useCallback, useEffect, useState } from 'react'
import {
  DEFAULT_PIECE_THEME,
  isPieceThemeId,
  type PieceThemeId,
} from '../models/themes'

const STORAGE_KEY = 'chess.pieceTheme'

// dont like the localstorage but it works for now...
function readStoredTheme(): PieceThemeId {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw && isPieceThemeId(raw)) return raw
  } catch {
    // ignore
  }
  return DEFAULT_PIECE_THEME
}

export function usePieceTheme() {
  const [themeId, setThemeIdState] = useState<PieceThemeId>(readStoredTheme)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, themeId)
    } catch {
      // ignore
    }
  }, [themeId])

  const setThemeId = useCallback((id: PieceThemeId) => {
    setThemeIdState(id)
  }, [])

  return { themeId, setThemeId }
}
