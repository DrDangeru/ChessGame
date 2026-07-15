import type { PieceColor } from './models/piece.js'

export type Color = PieceColor

export type { Piece, PieceColor, PieceKey, PieceType } from './models/piece.js'

export type ClientMessage =
  | { type: 'create' }
  | { type: 'join'; roomId: string }
  | { type: 'move'; from: string; to: string; promotion?: string }
  | { type: 'resign' }

export type ServerMessage =
  | {
      type: 'created'
      roomId: string
      color: Color
    }
  | {
      type: 'joined'
      roomId: string
      color: Color
      fen: string
      turn: Color
      status: GameStatus
    }
  | {
      type: 'state'
      fen: string
      turn: Color
      lastMove?: { from: string; to: string }
      status: GameStatus
      winner?: Color | 'draw'
    }
  | {
      type: 'player_joined'
      color: Color
    }
  | {
      type: 'player_left'
      color: Color
    }
  | {
      type: 'error'
      message: string
    }

export type GameStatus = 'waiting' | 'playing' | 'checkmate' | 'stalemate' | 'draw' | 'resigned'
