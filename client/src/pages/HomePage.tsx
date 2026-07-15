import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

type Props = {
  connected: boolean
  error: string | null
  onCreate: () => void
  onJoin: (roomId: string) => void
  onClearError: () => void
  roomId: string | null
}

export function HomePage({
  connected,
  error,
  onCreate,
  onJoin,
  onClearError,
  roomId,
}: Props) {
  const [code, setCode] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (roomId) {
      navigate(`/game/${roomId}`, { replace: true })
    }
  }, [roomId, navigate])

  function handleJoin(e: FormEvent) {
    e.preventDefault()
    if (!code.trim()) return
    onJoin(code)
  }

  return (
    <div className="page home">
      <div className="card">
        <p className="eyebrow">Realtime multiplayer</p>
        <h1>Chess</h1>
        <p className="subtitle">
          Create a room, share the code, and play. Moves are validated on the server.
        </p>

        <div className={`status-pill ${connected ? 'ok' : 'bad'}`}>
          {connected ? 'Connected' : 'Connecting…'}
        </div>

        {error && (
          <div className="banner error" role="alert">
            <span>{error}</span>
            <button type="button" className="linkish" onClick={onClearError}>
              Dismiss
            </button>
          </div>
        )}

        <div className="actions">
          <button type="button" className="btn primary" disabled={!connected} onClick={onCreate}>
            Create game
          </button>

          <div className="divider">
            <span>or join</span>
          </div>

          <form className="join-form" onSubmit={handleJoin}>
            <input
              value={code}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setCode(e.target.value.toUpperCase())}
              placeholder="ROOM CODE"
              maxLength={6}
              spellCheck={false}
              autoComplete="off"
              aria-label="Room code"
            />
            <button type="submit" className="btn" disabled={!connected || code.trim().length < 4}>
              Join
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
