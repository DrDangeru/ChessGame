# Chess Game

Simple realtime multiplayer chess.

## Stack

- **Client:** Vite + React + TypeScript + `react-chessboard` + `chess.js`
- **Server:** Node + Express + `ws` + `chess.js`

## Setup

```bash
npm install
npm run dev
```

- App: http://localhost:5173  
- API/WS: http://localhost:3001 (`/ws`, `/health`)

## Play

1. Open the app and click **Create game**
2. Share the 6-character room code
3. Second player enters the code and clicks **Join**
4. White moves first

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Client + server together |
| `npm run dev:client` | Vite only |
| `npm run dev:server` | WebSocket server only |
| `npm run build` | Production client build |
| `npm start` | Start server |
