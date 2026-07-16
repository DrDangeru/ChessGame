import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Chessboard } from 'react-chessboard'
import { Link } from 'react-router-dom'
import { Confetti } from '../components/Confetti'
import { PromotionPicker } from '../components/PromotionPicker'
import { ThemePicker } from '../components/ThemePicker'
import {
  canSelectSquare,
  getLegalMoves,
  getPieceAt,
  isLegalDrop,
} from '../engine/chessEngine'
import { useChessEngine } from '../hooks/useChessEngine'
import { useBoardTheme, usePieceTheme } from '../hooks/useTheme'
import {
  createCustomPieces,
  getBoardTheme,
  isPromotionRank,
  type PromotionPiece,
} from '../models'
import type { Color, GameStatus } from '../types'

type PendingPromotion = {
  from: string
  to: string
}

// FEN (Forsyth-Edwards Notation) is a standard notation for describing a
// particular board position of a chess game.
type Props = {
  roomId: string
  color: Color | null
  fen: string
  turn: Color
  status: GameStatus
  winner?: Color | 'draw'
  lastMove?: { from: string; to: string }
  opponentJoined: boolean
  error: string | null
  onMove: (from: string, to: string, promotion?: string) => void
  onResign: () => void
  onClearError: () => void
}

function statusLabel(
  status: GameStatus,
  winner: Color | 'draw' | undefined,
  color: Color | null,
  opponentJoined: boolean,
) {
  if (status === 'waiting' || !opponentJoined) return 'Waiting for opponent…'
  if (status === 'playing') return null
  if (status === 'checkmate') {
    if (winner === 'draw') return 'Draw'
    return winner === color ? 'You win by checkmate' : 'Checkmate — you lose'
  }
  if (status === 'stalemate') return 'Draw by stalemate'
  if (status === 'draw') return 'Draw'
  if (status === 'resigned') {
    return winner === color ? 'Opponent resigned — you win' : 'You resigned'
  }
  return status
}

export function GamePage({
  roomId,
  color,
  fen,
  turn,
  status,
  winner,
  lastMove,
  opponentJoined,
  error,
  onMove,
  onResign,
  onClearError,
}: Props) {
  const [optionSquares, setOptionSquares] = useState<Record<string, CSSProperties>>({})
  const [moveFrom, setMoveFrom] = useState<string | null>(null)
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null)
  const { themeId, setThemeId } = usePieceTheme()
  const { boardThemeId, setBoardThemeId } = useBoardTheme()
  const boardTheme = getBoardTheme(boardThemeId)
  const customPieces = useMemo(() => createCustomPieces(themeId), [themeId])
  useChessEngine(fen)
  const playing = status === 'playing' && opponentJoined
  const myTurn = playing && color === turn

  useEffect(() => {
    setPendingPromotion(null)
    setMoveFrom(null)
    setOptionSquares({})
  }, [fen, turn, status])

  const customSquareStyles = useMemo(() => {
    const styles: Record<string, CSSProperties> = { ...optionSquares }
    if (lastMove) {
      styles[lastMove.from] = {
        ...styles[lastMove.from],
        backgroundColor: 'rgba(255, 213, 79, 0.45)',
      }
      styles[lastMove.to] = {
        ...styles[lastMove.to],
        backgroundColor: 'rgba(255, 213, 79, 0.65)',
      }
    }
    if (pendingPromotion) {
      styles[pendingPromotion.from] = {
        ...styles[pendingPromotion.from],
        backgroundColor: 'rgba(110, 168, 255, 0.45)',
      }
      styles[pendingPromotion.to] = {
        ...styles[pendingPromotion.to],
        backgroundColor: 'rgba(110, 168, 255, 0.65)',
      }
    }
    return styles
  }, [optionSquares, lastMove, pendingPromotion])

  function showMoveOptions(square: string) {
    if (!myTurn || !color || pendingPromotion) {
      setOptionSquares({})
      setMoveFrom(null)
      return
    }
    if (!canSelectSquare(square, color)) {
      setOptionSquares({})
      setMoveFrom(null)
      return
    }
    const moves = getLegalMoves(square)
    if (moves.length === 0) {
      setOptionSquares({})
      setMoveFrom(null)
      return
    }
    const selected = getPieceAt(square)
    const next: Record<string, CSSProperties> = {}
    for (const move of moves) {
      const target = getPieceAt(move.to)
      next[move.to] = {
        background:
          target && target.color !== selected?.color
            ? 'radial-gradient(circle, rgba(0,0,0,.15) 85%, transparent 86%)'
            : 'radial-gradient(circle, rgba(0,0,0,.18) 25%, transparent 26%)',
        borderRadius: '50%',
      }
    }
    next[square] = { background: 'rgba(255, 213, 79, 0.5)' }
    setOptionSquares(next)
    setMoveFrom(square)
  }

  function attemptMove(sourceSquare: string, targetSquare: string): boolean {
    if (!myTurn || !color || pendingPromotion) return false
    const piece = getPieceAt(sourceSquare)
    if (!piece || piece.color !== color) return false
    if (!isLegalDrop(sourceSquare, targetSquare)) return false

    if (piece.type === 'p' && isPromotionRank(piece.color, targetSquare[1])) {
      setPendingPromotion({ from: sourceSquare, to: targetSquare })
      setOptionSquares({})
      setMoveFrom(null)
      return false
    }

    onMove(sourceSquare, targetSquare)
    setOptionSquares({})
    setMoveFrom(null)
    return true
  }

  function onSquareClick(square: string) {
    if (!myTurn || !color || pendingPromotion) return

    if (moveFrom) {
      if (square === moveFrom) {
        setMoveFrom(null)
        setOptionSquares({})
        return
      }
      // Legal destination (quiet move, capture, or promotion square).
      if (optionSquares[square]) {
        attemptMove(moveFrom, square)
        return
      }
      // Not a legal target — deselect. Own piece can be selected next.
      setMoveFrom(null)
      setOptionSquares({})
      if (canSelectSquare(square, color)) {
        showMoveOptions(square)
      }
      return
    }

    showMoveOptions(square)
  }

  function onPieceDrop(sourceSquare: string, targetSquare: string) {
    return attemptMove(sourceSquare, targetSquare)
  }

  function confirmPromotion(piece: PromotionPiece) {
    if (!pendingPromotion) return
    if (!isLegalDrop(pendingPromotion.from, pendingPromotion.to, piece)) return
    onMove(pendingPromotion.from, pendingPromotion.to, piece)
    setPendingPromotion(null)
    setOptionSquares({})
  }

  function cancelPromotion() {
    setPendingPromotion(null)
  }

  const banner = statusLabel(status, winner, color, opponentJoined)
  const won =
    Boolean(color) &&
    winner === color &&
    (status === 'checkmate' || status === 'resigned')

  return (
    <div className="page game">
      <Confetti active={won} />
      <header className="game-header">
        <Link to="/" className="back">
          ← Home
        </Link>
        <div className="room-meta">
          <span className="label">Room</span>
          <code className="room-code">{roomId}</code>
        </div>
      </header>

      <div className="game-layout">
        <aside className="panel">
          <h2>Match</h2>
          <dl className="facts">
            <div>
              <dt>You play</dt>
              <dd>{color === 'w' ? 'White' : color === 'b' ? 'Black' : '—'}</dd>
            </div>
            <div>
              <dt>Turn</dt>
              <dd>{turn === 'w' ? 'White' : 'Black'}</dd>
            </div>
            <div>
              <dt>Opponent</dt>
              <dd>{opponentJoined ? 'Connected' : 'Waiting…'}</dd>
            </div>
          </dl>

          {banner && <div className="banner info">{banner}</div>}
          {playing && myTurn && <div className="banner turn">Your move</div>}
          {playing && !myTurn && <div className="banner muted">Opponent&apos;s move</div>}

          {error && (
            <div className="banner error" role="alert">
              <span>{error}</span>
              <button type="button" className="linkish" onClick={onClearError}>
                Dismiss
              </button>
            </div>
          )}

          <ThemePicker kind="piece" value={themeId} onChange={setThemeId} />
          <ThemePicker kind="board" value={boardThemeId} onChange={setBoardThemeId} />

          <div className="panel-actions">
            <button
              type="button"
              className="btn danger"
              disabled={!playing}
              onClick={onResign}
            >
              Resign
            </button>
            <p className="hint">
              Share room code <strong>{roomId}</strong> with a friend.
            </p>
          </div>
        </aside>

        <div className="board-wrap">
          <Chessboard
            position={fen}
            onPieceDrop={onPieceDrop}
            onSquareClick={onSquareClick}
            onPieceDragBegin={(_piece: string, square: string) => showMoveOptions(square)}
            boardOrientation={color === 'b' ? 'black' : 'white'}
            arePiecesDraggable={Boolean(myTurn) && !pendingPromotion}
            customPieces={customPieces}
            customBoardStyle={{
              borderRadius: '12px',
              boxShadow: '0 24px 60px rgba(0,0,0,.35)',
            }}
            customDarkSquareStyle={boardTheme.darkSquare}
            customLightSquareStyle={boardTheme.lightSquare}
            customSquareStyles={customSquareStyles}
            animationDuration={180}
          />
          {pendingPromotion && color && (
            <PromotionPicker
              color={color}
              themeId={themeId}
              onSelect={confirmPromotion}
              onCancel={cancelPromotion}
            />
          )}
        </div>
      </div>
    </div>
  )
}
