import cors from 'cors'
import express from 'express'
import { createServer } from 'http'
import { WebSocketServer, type WebSocket } from 'ws'
import { Room } from './room.js'
import type { ClientMessage, ServerMessage } from './types.js'

const PORT = Number(process.env.PORT) || 3001
const rooms = new Map<string, Room>()
const socketRoom = new Map<WebSocket, string>()

function roomId() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let id = ''
  for (let i = 0; i < 6; i++) {
    id += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return id
}

function send(ws: WebSocket, message: ServerMessage) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(message))
  }
}

function leaveRoom(ws: WebSocket) {
  const id = socketRoom.get(ws)
  if (!id) return
  const room = rooms.get(id)
  socketRoom.delete(ws)
  if (!room) return

  const color = room.removePlayer(ws)
  if (color) {
    room.broadcast({ type: 'player_left', color })
    if (room.getStatus() === 'resigned') {
      room.broadcastAll({
        type: 'state',
        fen: room.getFen(),
        turn: room.getTurn(),
        status: room.getStatus(),
        winner: room.getWinner(),
      })
    }
  }

  if (room.isEmpty()) {
    rooms.delete(id)
  }
}

const app = express()
app.use(cors())
app.get('/health', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size })
})

const server = createServer(app)
const wss = new WebSocketServer({ server, path: '/ws' })

wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    let msg: ClientMessage
    try {
      msg = JSON.parse(String(raw)) as ClientMessage
    } catch {
      send(ws, { type: 'error', message: 'Invalid JSON' })
      return
    }

    if (msg.type === 'create') {
      leaveRoom(ws)
      let id = roomId()
      while (rooms.has(id)) id = roomId()
      const room = new Room(id)
      rooms.set(id, room)
      const color = room.addPlayer(ws)!
      socketRoom.set(ws, id)
      send(ws, { type: 'created', roomId: id, color })
      return
    }

    if (msg.type === 'join') {
      const id = msg.roomId?.trim().toUpperCase()
      if (!id) {
        send(ws, { type: 'error', message: 'Room code required' })
        return
      }
      const room = rooms.get(id)
      if (!room) {
        send(ws, { type: 'error', message: 'Room not found' })
        return
      }
      if (room.getPlayerCount() >= 2) {
        send(ws, { type: 'error', message: 'Room is full' })
        return
      }
      leaveRoom(ws)
      const color = room.addPlayer(ws)
      if (!color) {
        send(ws, { type: 'error', message: 'Room is full' })
        return
      }
      socketRoom.set(ws, id)
      send(ws, {
        type: 'joined',
        roomId: id,
        color,
        fen: room.getFen(),
        turn: room.getTurn(),
        status: room.getStatus(),
      })
      room.broadcast({ type: 'player_joined', color }, ws)
      if (room.getStatus() === 'playing') {
        room.broadcastAll({
          type: 'state',
          fen: room.getFen(),
          turn: room.getTurn(),
          status: room.getStatus(),
        })
      }
      return
    }

    const roomIdForSocket = socketRoom.get(ws)
    if (!roomIdForSocket) {
      send(ws, { type: 'error', message: 'Join a room first' })
      return
    }
    const room = rooms.get(roomIdForSocket)
    if (!room) {
      send(ws, { type: 'error', message: 'Room no longer exists' })
      return
    }

    if (msg.type === 'move') {
      const result = room.makeMove(ws, msg.from, msg.to, msg.promotion)
      if (!result.ok) {
        send(ws, { type: 'error', message: result.error })
        return
      }
      room.broadcastAll({
        type: 'state',
        fen: result.fen,
        turn: result.turn,
        lastMove: { from: result.from, to: result.to },
        status: result.status,
        winner: result.winner,
      })
      return
    }

    if (msg.type === 'resign') {
      const result = room.resign(ws)
      if (!result.ok) {
        send(ws, { type: 'error', message: result.error })
        return
      }
      room.broadcastAll({
        type: 'state',
        fen: result.fen,
        turn: result.turn,
        status: result.status,
        winner: result.winner,
      })
    }
  })

  ws.on('close', () => leaveRoom(ws))
})

server.listen(PORT, () => {
  console.log(`Chess server on http://localhost:${PORT} (ws path /ws)`)
})
