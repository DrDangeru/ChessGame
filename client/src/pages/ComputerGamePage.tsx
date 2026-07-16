import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Chessboard } from 'react-chessboard'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Confetti } from '../components/Confetti'
import { PromotionPicker } from '../components/PromotionPicker'
import { ThemePicker } from '../components/ThemePicker'
import {
  canSelectSquare,
  getLegalMoves,
  getPieceAt,
  isLegalDrop,
  syncChessEngine,
} from '../engine/chessEngine'
import {
  applyMove,
  chooseComputerMove,
  computerThinkDelay,
  parseComputerElo,
} from '../engine/computerAi'
import { useBoardTheme, usePieceTheme } from '../hooks/useTheme'
import {
  createCustomPieces,
  getBoardTheme,
  isPromotionRank,
  type PromotionPiece,
} from '../models'
import type { Color, GameStatus } from '../types'
import { COMPUTER_ELOS, type ComputerElo } from './HomePage'

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

type PendingPromotion = {
  from: string
  to: string
}

function statusLabel(
  status: GameStatus,
  winner: Color | 'draw' | undefined,
  color: Color,
) {
  if (status === 'playing') return null
  if (status === 'checkmate') {
    return winner === color ? 'You win by checkmate' : 'Checkmate — computer wins'
  }
  if (status === 'stalemate') return 'Draw by stalemate'
  if (status === 'draw') return 'Draw'
  if (status === 'resigned') {
    return winner === color ? 'Computer resigned — you win' : 'You resigned'
  }
  return status
}

export function ComputerGamePage() {
  const { elo: eloParam } = useParams()
  const eloValid = Boolean(
    eloParam && COMPUTER_ELOS.includes(Number(eloParam) as ComputerElo),
  )
  const elo = parseComputerElo(eloParam)

  const [fen, setFen] = useState(START_FEN)
  const [turn, setTurn] = useState<Color>('w')
  const [status, setStatus] = useState<GameStatus>('playing')
  const [winner, setWinner] = useState<Color | 'draw' | undefined>()
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | undefined>()
  const [optionSquares, setOptionSquares] = useState<Record<string, CSSProperties>>({})
  const [moveFrom, setMoveFrom] = useState<string | null>(null)
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null)
  const [thinking, setThinking] = useState(false)

  const playerColor: Color = 'w'
  const { themeId, setThemeId } = usePieceTheme()
  const { boardThemeId, setBoardThemeId } = useBoardTheme()
  const boardTheme = getBoardTheme(boardThemeId)
  const customPieces = useMemo(() => createCustomPieces(themeId), [themeId])

  const playing = status === 'playing'
  const myTurn = playing && turn === playerColor && !thinking

  useEffect(() => {
    syncChessEngine(fen)
  }, [fen])

  useEffect(() => {
    setPendingPromotion(null)
    setMoveFrom(null)
    setOptionSquares({})
  }, [fen, turn, status])

  useEffect(() => {
    if (!eloValid || !playing || turn === playerColor) return

    let cancelled = false
    setThinking(true)
    const timer = window.setTimeout(() => {
      if (cancelled) return
      const move = chooseComputerMove(fen, elo)
      if (!move) {
        setThinking(false)
        return
      }
      const applied = applyMove(fen, move.from, move.to, move.promotion)
      if (!applied) {
        setThinking(false)
        return
      }
      setFen(applied.fen)
      setTurn(applied.turn)
      setStatus(applied.status)
      setWinner(applied.winner)
      setLastMove({ from: applied.from, to: applied.to })
      setThinking(false)
    }, computerThinkDelay(elo))

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      setThinking(false)
    }
  }, [elo, eloValid, fen, playerColor, playing, turn])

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

  if (!eloValid) {
    return <Navigate to="/" replace />
  }

  function showMoveOptions(square: string) {
    if (!myTurn || pendingPromotion) {
      setOptionSquares({})
      setMoveFrom(null)
      return
    }
    if (!canSelectSquare(square, playerColor)) {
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

  function playHumanMove(from: string, to: string, promotion?: string) {
    const applied = applyMove(fen, from, to, promotion)
    if (!applied) return false
    setFen(applied.fen)
    setTurn(applied.turn)
    setStatus(applied.status)
    setWinner(applied.winner)
    setLastMove({ from: applied.from, to: applied.to })
    setOptionSquares({})
    setMoveFrom(null)
    setPendingPromotion(null)
    return true
  }

  function attemptMove(sourceSquare: string, targetSquare: string): boolean {
    if (!myTurn || pendingPromotion) return false
    const piece = getPieceAt(sourceSquare)
    if (!piece || piece.color !== playerColor) return false
    if (!isLegalDrop(sourceSquare, targetSquare)) return false

    if (piece.type === 'p' && isPromotionRank(piece.color, targetSquare[1])) {
      setPendingPromotion({ from: sourceSquare, to: targetSquare })
      setOptionSquares({})
      setMoveFrom(null)
      return false
    }

    return playHumanMove(sourceSquare, targetSquare)
  }

  function onSquareClick(square: string) {
    if (!myTurn || pendingPromotion) return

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
      if (canSelectSquare(square, playerColor)) {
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
    playHumanMove(pendingPromotion.from, pendingPromotion.to, piece)
  }

  function resign() {
    if (!playing) return
    setStatus('resigned')
    setWinner('b')
    setThinking(false)
  }

  const banner = statusLabel(status, winner, playerColor)
  const won = winner === playerColor && (status === 'checkmate' || status === 'resigned')

  return (
    <div className="page game">
      <Confetti active={won} />
      <header className="game-header">
        <Link to="/" className="back">
          ← Home
        </Link>
        <div className="room-meta">
          <span className="label">Computer</span>
          <code className="room-code">ELO {elo}</code>
        </div>
      </header>

      <div className="game-layout">
        <aside className="panel">
          <h2>Match</h2>
          <dl className="facts">
            <div>
              <dt>You play</dt>
              <dd>White</dd>
            </div>
            <div>
              <dt>Turn</dt>
              <dd>{turn === 'w' ? 'White' : 'Black'}</dd>
            </div>
            <div>
              <dt>Opponent</dt>
              <dd>Computer · {elo}</dd>
            </div>
          </dl>

          {banner && <div className="banner info">{banner}</div>}
          {playing && myTurn && <div className="banner turn">Your move</div>}
          {playing && !myTurn && (
            <div className="banner muted">{thinking ? 'Computer is thinking…' : "Computer's move"}</div>
          )}

          <ThemePicker kind="piece" value={themeId} onChange={setThemeId} />
          <ThemePicker kind="board" value={boardThemeId} onChange={setBoardThemeId} />

          <div className="panel-actions">
            <button type="button" className="btn danger" disabled={!playing} onClick={resign}>
              Resign
            </button>
            <p className="hint">Local game — no room code needed.</p>
          </div>
        </aside>

        <div className="board-wrap">
          <Chessboard
            position={fen}
            onPieceDrop={onPieceDrop}
            onSquareClick={onSquareClick}
            onPieceDragBegin={(_piece: string, square: string) => showMoveOptions(square)}
            boardOrientation="white"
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
          {pendingPromotion && (
            <PromotionPicker
              color={playerColor}
              themeId={themeId}
              onSelect={confirmPromotion}
              onCancel={() => setPendingPromotion(null)}
            />
          )}
        </div>
      </div>
    </div>
  )
}
