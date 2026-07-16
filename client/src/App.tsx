import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { useChessSocket } from './hooks/useChessSocket'
import { ComputerGamePage } from './pages/ComputerGamePage'
import { GamePage } from './pages/GamePage'
import { HomePage } from './pages/HomePage'

function GameRoute({
  socket,
}: {
  socket: ReturnType<typeof useChessSocket>
}) {
  const { roomId: paramId } = useParams()
  const joinedRef = useRef<string | null>(null)
  const roomId = socket.roomId ?? paramId ?? ''

  useEffect(() => {
    if (!paramId || !socket.connected || socket.color) return
    if (joinedRef.current === paramId) return
    joinedRef.current = paramId
    socket.joinGame(paramId)
  }, [paramId, socket.connected, socket.color, socket.joinGame])

  return (
    <GamePage
      roomId={roomId}
      color={socket.color}
      fen={socket.fen}
      turn={socket.turn}
      status={socket.status}
      winner={socket.winner}
      lastMove={socket.lastMove}
      opponentJoined={socket.opponentJoined}
      error={socket.error}
      onMove={socket.makeMove}
      onResign={socket.resign}
      onClearError={socket.clearError}
    />
  )
}

export default function App() {
  const socket = useChessSocket()

  return (
    <Routes>
      <Route
        path="/"
        element={
          <HomePage
            connected={socket.connected}
            error={socket.error}
            onCreate={socket.createGame}
            onJoin={socket.joinGame}
            onClearError={socket.clearError}
            roomId={socket.roomId}
          />
        }
      />
      <Route path="/game/:roomId" element={<GameRoute socket={socket} />} />
      <Route path="/computer/:elo" element={<ComputerGamePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
