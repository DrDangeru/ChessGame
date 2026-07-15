import { Chess } from 'chess.js'
import type { WebSocket } from 'ws'
import type { Color, GameStatus, ServerMessage } from './types.js'

export class Room {
  readonly id: string
  private chess = new Chess()
  private players = new Map<Color, WebSocket>()
  private status: GameStatus = 'waiting'
  private winner?: Color | 'draw'

  constructor(id: string) {
    this.id = id
  }

  getPlayerCount() {
    return this.players.size
  }

  getColor(ws: WebSocket): Color | undefined {
    for (const [color, socket] of this.players) {
      if (socket === ws) return color
    }
    return undefined
  }

  addPlayer(ws: WebSocket): Color | null {
    if (this.players.size >= 2) return null
    const color: Color = this.players.has('w') ? 'b' : 'w'
    this.players.set(color, ws)
    if (this.players.size === 2 && this.status === 'waiting') {
      this.status = 'playing'
    }
    return color
  }

  removePlayer(ws: WebSocket): Color | undefined {
    const color = this.getColor(ws)
    if (!color) return undefined
    this.players.delete(color)
    if (this.status === 'playing') {
      this.status = 'resigned'
      this.winner = color === 'w' ? 'b' : 'w'
    }
    return color
  }

  isEmpty() {
    return this.players.size === 0
  }

  getFen() {
    return this.chess.fen()
  }

  getTurn(): Color {
    return this.chess.turn()
  }

  getStatus() {
    return this.status
  }

  getWinner() {
    return this.winner
  }

  makeMove(ws: WebSocket, from: string, to: string, promotion?: string) {
    if (this.status !== 'playing') {
      return { ok: false as const, error: 'Game is not in progress' }
    }

    const color = this.getColor(ws)
    if (!color) {
      return { ok: false as const, error: 'You are not in this game' }
    }

    if (this.chess.turn() !== color) {
      return { ok: false as const, error: 'Not your turn' }
    }

    try {
      const result = this.chess.move({
        from,
        to,
        promotion: promotion as 'q' | 'r' | 'b' | 'n' | undefined,
      })
      if (!result) {
        return { ok: false as const, error: 'Illegal move' }
      }
    } catch {
      return { ok: false as const, error: 'Illegal move' }
    }

    this.updateStatusFromBoard()
    return {
      ok: true as const,
      from,
      to,
      fen: this.chess.fen(),
      turn: this.chess.turn() as Color,
      status: this.status,
      winner: this.winner,
    }
  }

  resign(ws: WebSocket) {
    if (this.status !== 'playing') {
      return { ok: false as const, error: 'Game is not in progress' }
    }
    const color = this.getColor(ws)
    if (!color) {
      return { ok: false as const, error: 'You are not in this game' }
    }
    this.status = 'resigned'
    this.winner = color === 'w' ? 'b' : 'w'
    return {
      ok: true as const,
      fen: this.chess.fen(),
      turn: this.chess.turn() as Color,
      status: this.status,
      winner: this.winner,
    }
  }

  private updateStatusFromBoard() {
    if (this.chess.isCheckmate()) {
      this.status = 'checkmate'
      this.winner = this.chess.turn() === 'w' ? 'b' : 'w'
    } else if (this.chess.isStalemate()) {
      this.status = 'stalemate'
      this.winner = 'draw'
    } else if (this.chess.isDraw()) {
      this.status = 'draw'
      this.winner = 'draw'
    }
  }

  send(ws: WebSocket, message: ServerMessage) {
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify(message))
    }
  }

  broadcast(message: ServerMessage, except?: WebSocket) {
    for (const socket of this.players.values()) {
      if (socket !== except) {
        this.send(socket, message)
      }
    }
  }

  broadcastAll(message: ServerMessage) {
    for (const socket of this.players.values()) {
      this.send(socket, message)
    }
  }
}
