import type { CSSProperties, ReactElement } from 'react'
import {
  ALL_PIECE_KEYS,
  type PieceColor,
  type PieceKey,
  type PieceType,
  parsePieceKey,
} from './piece'
import {
  getPieceTheme,
  materialFor,
  type PieceMaterial,
  type PieceTheme,
  type PieceThemeId,
} from './themes'

export type PieceSvgProps = {
  color: PieceColor
  theme?: PieceThemeId | PieceTheme
  size?: number | string
  className?: string
  style?: CSSProperties
}

function resolveTheme(theme?: PieceThemeId | PieceTheme): PieceTheme {
  if (!theme) return getPieceTheme('wood')
  if (typeof theme === 'string') return getPieceTheme(theme)
  return theme
}

function fillId(prefix: string, color: PieceColor) {
  return `${prefix}-${color}-fill`
}

function glossId(prefix: string, color: PieceColor) {
  return `${prefix}-${color}-gloss`
}

function defsFor(
  prefix: string,
  color: PieceColor,
  material: PieceMaterial,
  themeId: PieceThemeId,
) {
  const fid = fillId(prefix, color)
  const gid = glossId(prefix, color)

  if (themeId === 'wood') {
    return (
      <defs>
        <linearGradient id={fid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={material.highlight} />
          <stop offset="35%" stopColor={material.fillLight} />
          <stop offset="70%" stopColor={material.fillDark} />
          <stop offset="100%" stopColor={material.shadow} />
        </linearGradient>
        <pattern id={`${prefix}-${color}-grain`} width="6" height="6" patternUnits="userSpaceOnUse">
          <path
            d="M0 3h6M3 0v6"
            stroke={material.shadow}
            strokeOpacity="0.12"
            strokeWidth="0.4"
            fill="none"
          />
        </pattern>
        <radialGradient id={gid} cx="30%" cy="25%" r="65%">
          <stop offset="0%" stopColor={material.gloss ?? '#fff'} stopOpacity="0.35" />
          <stop offset="55%" stopColor={material.gloss ?? '#fff'} stopOpacity="0.05" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.15" />
        </radialGradient>
      </defs>
    )
  }

  if (themeId === 'plastic') {
    return (
      <defs>
        <linearGradient id={fid} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor={material.highlight} />
          <stop offset="40%" stopColor={material.fillLight} />
          <stop offset="100%" stopColor={material.fillDark} />
        </linearGradient>
        <linearGradient id={gid} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={material.gloss ?? '#fff'} stopOpacity="0.85" />
          <stop offset="35%" stopColor={material.gloss ?? '#fff'} stopOpacity="0.15" />
          <stop offset="70%" stopColor="#000" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
      </defs>
    )
  }

  return (
    <defs>
      <linearGradient id={fid} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={material.highlight} />
        <stop offset="25%" stopColor={material.fillLight} />
        <stop offset="50%" stopColor={material.fillDark} />
        <stop offset="75%" stopColor={material.fillLight} />
        <stop offset="100%" stopColor={material.shadow} />
      </linearGradient>
      <linearGradient id={gid} x1="20%" y1="0%" x2="80%" y2="100%">
        <stop offset="0%" stopColor={material.gloss ?? '#fff'} stopOpacity="0.7" />
        <stop offset="40%" stopColor={material.gloss ?? '#fff'} stopOpacity="0.1" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.35" />
      </linearGradient>
    </defs>
  )
}

function pieceSvg(
  color: PieceColor,
  themeInput: PieceThemeId | PieceTheme | undefined,
  paths: ReactElement,
  size: number | string = '100%',
  className?: string,
  style?: CSSProperties,
  prefix = 'piece',
) {
  const theme = resolveTheme(themeInput)
  const material = materialFor(theme, color)
  const fid = fillId(prefix, color)
  const gid = glossId(prefix, color)
  const grainUrl = theme.id === 'wood' ? `url(#${prefix}-${color}-grain)` : undefined

  return (
    <svg
      viewBox="0 0 45 45"
      width={size}
      height={size}
      className={className}
      style={{ overflow: 'visible', display: 'block', ...style }}
      aria-hidden
    >
      {defsFor(prefix, color, material, theme.id)}
      <g
        fill={`url(#${fid})`}
        stroke={material.stroke}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        paintOrder="stroke fill"
      >
        {paths}
      </g>
      {grainUrl && (
        <g fill={grainUrl} stroke="none" opacity={0.55} style={{ mixBlendMode: 'multiply' }}>
          {paths}
        </g>
      )}
      <g fill={`url(#${gid})`} stroke="none" style={{ mixBlendMode: 'soft-light' }}>
        {paths}
      </g>
    </svg>
  )
}

const PAWN_PATH = (
  <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
)

function knightPaths(stroke: string, _accent: string) {
  return (
    <>
      <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
      <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
      <path
        d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0z"
        fill={stroke}
        stroke={stroke}
      />
      <path
        d="M15 15.5a.5 1.5 0 1 1-1 0 .5 1.5 0 1 1 1 0z"
        transform="matrix(.866 .5 -.5 .866 9.693 -5.173)"
        fill={stroke}
        stroke={stroke}
      />
    </>
  )
}

function bishopPaths(stroke: string) {
  return (
    <>
      <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z" />
      <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
      <path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z" />
      <path
        d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5"
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </>
  )
}

function rookPaths(stroke: string) {
  return (
    <>
      <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
      <path d="M34 14l-3 3H14l-3-3" />
      <path d="M31 17v12.5H14V17" />
      <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
      <path d="M11 14h23" fill="none" stroke={stroke} strokeWidth={1.5} />
    </>
  )
}

const QUEEN_PATHS = (
  <>
    <path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM24.5 7.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0z" />
    <path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" />
    <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
    <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" />
  </>
)

function kingPaths(stroke: string, fill: string) {
  return (
    <>
      <path d="M22.5 11.63V6M20 8h5" fill="none" stroke={stroke} strokeWidth={1.5} />
      <path
        d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"
        fill={fill}
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
      <path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" />
    </>
  )
}

export function PawnSvg({ color, theme, size, className, style }: PieceSvgProps) {
  return pieceSvg(color, theme, PAWN_PATH, size, className, style, 'pawn')
}

export function KnightSvg({ color, theme, size, className, style }: PieceSvgProps) {
  const material = materialFor(resolveTheme(theme), color)
  return pieceSvg(
    color,
    theme,
    knightPaths(material.stroke, material.highlight),
    size,
    className,
    style,
    'knight',
  )
}

export function BishopSvg({ color, theme, size, className, style }: PieceSvgProps) {
  const material = materialFor(resolveTheme(theme), color)
  return pieceSvg(color, theme, bishopPaths(material.stroke), size, className, style, 'bishop')
}

export function RookSvg({ color, theme, size, className, style }: PieceSvgProps) {
  const material = materialFor(resolveTheme(theme), color)
  return pieceSvg(color, theme, rookPaths(material.stroke), size, className, style, 'rook')
}

export function QueenSvg({ color, theme, size, className, style }: PieceSvgProps) {
  return pieceSvg(color, theme, QUEEN_PATHS, size, className, style, 'queen')
}

export function KingSvg({ color, theme, size, className, style }: PieceSvgProps) {
  const material = materialFor(resolveTheme(theme), color)
  return pieceSvg(
    color,
    theme,
    kingPaths(material.stroke, `url(#${fillId('king', color)})`),
    size,
    className,
    style,
    'king',
  )
}

const PIECE_COMPONENTS: Record<PieceType, (props: PieceSvgProps) => ReactElement> = {
  p: PawnSvg,
  n: KnightSvg,
  b: BishopSvg,
  r: RookSvg,
  q: QueenSvg,
  k: KingSvg,
}

export function PieceSvg({
  type,
  color,
  theme,
  size,
  className,
  style,
}: PieceSvgProps & { type: PieceType }) {
  const Component = PIECE_COMPONENTS[type]
  return (
    <Component color={color} theme={theme} size={size} className={className} style={style} />
  )
}

export function PieceByKey({
  pieceKey,
  theme,
  size,
  className,
  style,
}: {
  pieceKey: PieceKey | string
  theme?: PieceThemeId | PieceTheme
  size?: number | string
  className?: string
  style?: CSSProperties
}) {
  const piece = parsePieceKey(pieceKey)
  if (!piece) return null
  return (
    <PieceSvg
      type={piece.type}
      color={piece.color}
      theme={theme}
      size={size}
      className={className}
      style={style}
    />
  )
}

export function createCustomPieces(
  themeId: PieceThemeId = 'wood',
): Record<string, (props: { squareWidth: number }) => ReactElement> {
  const pieces: Record<string, (props: { squareWidth: number }) => ReactElement> = {}
  const theme = getPieceTheme(themeId)

  for (const key of ALL_PIECE_KEYS) {
    const piece = parsePieceKey(key)!
    const Component = PIECE_COMPONENTS[piece.type]
    pieces[key] = ({ squareWidth }) => (
      <div
        style={{
          width: squareWidth,
          height: squareWidth,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'visible',
          filter:
            themeId === 'metal'
              ? 'drop-shadow(0 2px 2px rgba(0,0,0,.45))'
              : themeId === 'plastic'
                ? 'drop-shadow(0 1px 2px rgba(0,0,0,.25))'
                : 'drop-shadow(0 2px 3px rgba(0,0,0,.35))',
        }}
      >
        <Component color={piece.color} theme={theme} size={squareWidth * 0.88} />
      </div>
    )
  }

  return pieces
}
