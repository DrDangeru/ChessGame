import { Chess, type Move, type Square } from 'chess.js'
import type { ComputerElo } from '../pages/HomePage'

const PIECE_VALUE: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
}

type EloProfile = {
  depth: number
  blunderChance: number
  thinkMs: [number, number]
}

const ELO_PROFILES: Record<ComputerElo, EloProfile> = {
  700: { depth: 1, blunderChance: 0.45, thinkMs: [250, 550] },
  1000: { depth: 2, blunderChance: 0.25, thinkMs: [350, 700] },
  1300: { depth: 2, blunderChance: 0.1, thinkMs: [450, 900] },
  2000: { depth: 3, blunderChance: 0.03, thinkMs: [550, 1100] },
}

export function isComputerElo(value: string): value is `${ComputerElo}` {
  return value === '700' || value === '1000' || value === '1300' || value === '2000'
}

export function parseComputerElo(value: string | undefined): ComputerElo {
  if (value === '700' || value === '1000' || value === '1300' || value === '2000') {
    return Number(value) as ComputerElo
  }
  return 1000
}

function evaluateBoard(game: Chess): number {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? -100000 : 100000
  }
  if (game.isDraw() || game.isStalemate() || game.isThreefoldRepetition()) {
    return 0
  }

  let score = 0
  const board = game.board()
  for (const row of board) {
    for (const piece of row) {
      if (!piece) continue
      const value = PIECE_VALUE[piece.type] ?? 0
      score += piece.color === 'w' ? value : -value
    }
  }

  // Small mobility bonus so the engine prefers active positions.
  const mobility = game.moves().length
  score += game.turn() === 'w' ? mobility : -mobility
  return score
}

function minimax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
): number {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoard(game)
  }

  const moves = game.moves({ verbose: true })
  if (maximizing) {
    let best = -Infinity
    for (const move of moves) {
      game.move(move)
      best = Math.max(best, minimax(game, depth - 1, alpha, beta, false))
      game.undo()
      alpha = Math.max(alpha, best)
      if (beta <= alpha) break
    }
    return best
  }

  let best = Infinity
  for (const move of moves) {
    game.move(move)
    best = Math.min(best, minimax(game, depth - 1, alpha, beta, true))
    game.undo()
    beta = Math.min(beta, best)
    if (beta <= alpha) break
  }
  return best
}

function scoreMove(game: Chess, move: Move, depth: number): number {
  game.move(move)
  const score = minimax(game, depth - 1, -Infinity, Infinity, game.turn() === 'w')
  game.undo()
  return score
}

function pickBlunder(moves: Move[]): Move {
  // Prefer hanging pieces / captures randomly for weaker play.
  const captures = moves.filter((m) => m.captured)
  const pool = captures.length > 0 && Math.random() < 0.6 ? captures : moves
  return pool[Math.floor(Math.random() * pool.length)]
}

export function chooseComputerMove(fen: string, elo: ComputerElo): Move | null {
  const game = new Chess(fen)
  const moves = game.moves({ verbose: true })
  if (moves.length === 0) return null

  const profile = ELO_PROFILES[elo]
  if (Math.random() < profile.blunderChance) {
    return pickBlunder(moves)
  }

  const maximizing = game.turn() === 'w'
  let bestScore = maximizing ? -Infinity : Infinity
  let bestMoves: Move[] = []

  for (const move of moves) {
    const score = scoreMove(game, move, profile.depth)
    if (maximizing) {
      if (score > bestScore) {
        bestScore = score
        bestMoves = [move]
      } else if (score === bestScore) {
        bestMoves.push(move)
      }
    } else if (score < bestScore) {
      bestScore = score
      bestMoves = [move]
    } else if (score === bestScore) {
      bestMoves.push(move)
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] ?? moves[0]
}

export function computerThinkDelay(elo: ComputerElo): number {
  const [min, max] = ELO_PROFILES[elo].thinkMs
  return min + Math.floor(Math.random() * (max - min + 1))
}

export type AppliedMove = {
  from: Square
  to: Square
  promotion?: string
  fen: string
  turn: 'w' | 'b'
  status: 'playing' | 'checkmate' | 'stalemate' | 'draw'
  winner?: 'w' | 'b' | 'draw'
}

export function applyMove(
  fen: string,
  from: string,
  to: string,
  promotion?: string,
): AppliedMove | null {
  const game = new Chess(fen)
  let result
  try {
    result = game.move({
      from: from as Square,
      to: to as Square,
      promotion: promotion as 'q' | 'r' | 'b' | 'n' | undefined,
    })
  } catch {
    return null
  }
  if (!result) return null

  let status: AppliedMove['status'] = 'playing'
  let winner: AppliedMove['winner']
  if (game.isCheckmate()) {
    status = 'checkmate'
    winner = game.turn() === 'w' ? 'b' : 'w'
  } else if (game.isStalemate()) {
    status = 'stalemate'
    winner = 'draw'
  } else if (game.isDraw() || game.isThreefoldRepetition() || game.isInsufficientMaterial()) {
    status = 'draw'
    winner = 'draw'
  }

  return {
    from: result.from,
    to: result.to,
    promotion: result.promotion,
    fen: game.fen(),
    turn: game.turn(),
    status,
    winner,
  }
}
