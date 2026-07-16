import { useCallback, useEffect, useRef, useState } from 'react'
import type { ClientMessage, Color, GameStatus, ServerMessage } from '../types'

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

function wsUrl() {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  if (import.meta.env.DEV) {
    return `${proto}//${window.location.host}/ws`
  }
  return `${proto}//${window.location.host}/ws`
}

export function useChessSocket() {
  const wsRef = useRef<WebSocket | null>(null)
  const [connected, setConnected] = useState(false)
  const [roomId, setRoomId] = useState<string | null>(null)
  const [color, setColor] = useState<Color | null>(null)
  const [fen, setFen] = useState(START_FEN)
  const [turn, setTurn] = useState<Color>('w')
  const [status, setStatus] = useState<GameStatus>('waiting')
  const [winner, setWinner] = useState<Color | 'draw' | undefined>()
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | undefined>()
  const [error, setError] = useState<string | null>(null)
  const [opponentJoined, setOpponentJoined] = useState(false)

  useEffect(() => {
    const ws = new WebSocket(wsUrl())
    wsRef.current = ws

    ws.onopen = () => {
      setConnected(true)
    }
    ws.onclose = () => {
      setConnected(false)
      setOpponentJoined(false)
    }
    // Transport failures are silent; only room/join failures surface as errors.

    ws.onmessage = (event) => {
      let msg: ServerMessage
      try {
        msg = JSON.parse(String(event.data)) as ServerMessage
      } catch {
        return
      }

      if (msg.type === 'created') {
        setRoomId(msg.roomId)
        setColor(msg.color)
        setFen(START_FEN)
        setTurn('w')
        setStatus('waiting')
        setWinner(undefined)
        setLastMove(undefined)
        setOpponentJoined(false)
        setError(null)
        return
      }

      if (msg.type === 'joined') {
        setRoomId(msg.roomId)
        setColor(msg.color)
        setFen(msg.fen)
        setTurn(msg.turn)
        setStatus(msg.status)
        setWinner(undefined)
        setLastMove(undefined)
        setOpponentJoined(msg.status === 'playing')
        setError(null)
        return
      }

      if (msg.type === 'state') {
        setFen(msg.fen)
        setTurn(msg.turn)
        setStatus(msg.status)
        setWinner(msg.winner)
        setLastMove(msg.lastMove)
        if (msg.status === 'playing') setOpponentJoined(true)
        return
      }

      if (msg.type === 'player_joined') {
        setOpponentJoined(true)
        return
      }

      if (msg.type === 'player_left') {
        setOpponentJoined(false)
        return
      }

      if (msg.type === 'error') {
        setError(msg.message)
      }
    }

    return () => {
      ws.close()
      wsRef.current = null
    }
  }, [])

  const send = useCallback((message: ClientMessage) => {
    const ws = wsRef.current
    if (!ws || ws.readyState !== WebSocket.OPEN) return
    // Clear previous room errors when the user retries create/join.
    if (message.type === 'create' || message.type === 'join') setError(null)
    ws.send(JSON.stringify(message))
  }, [])

  const createGame = useCallback(() => send({ type: 'create' }), [send])
  const joinGame = useCallback(
    (id: string) => send({ type: 'join', roomId: id.trim().toUpperCase() }),
    [send],
  )
  const makeMove = useCallback(
    (from: string, to: string, promotion?: string) =>
      send({ type: 'move', from, to, promotion }),
    [send],
  )
  const resign = useCallback(() => send({ type: 'resign' }), [send])
  const clearError = useCallback(() => setError(null), [])

  return {
    connected,
    roomId,
    color,
    fen,
    turn,
    status,
    winner,
    lastMove,
    error,
    opponentJoined,
    createGame,
    joinGame,
    makeMove,
    resign,
    clearError,
  }
}
