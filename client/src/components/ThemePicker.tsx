import type { CSSProperties, ReactNode } from 'react'
import { PieceByKey } from '../models'
import { BOARD_THEME_LIST, type BoardThemeId } from '../models/boardThemes'
import { PIECE_THEME_LIST, type PieceThemeId } from '../models/themes'

type PiecePickerProps = {
  kind: 'piece'
  value: PieceThemeId
  onChange: (id: PieceThemeId) => void
}

type BoardPickerProps = {
  kind: 'board'
  value: BoardThemeId
  onChange: (id: BoardThemeId) => void
}

type Props = PiecePickerProps | BoardPickerProps

type ThemeOption = {
  id: string
  label: string
  description: string
  preview: ReactNode
}

function buildOptions(props: Props): ThemeOption[] {
  if (props.kind === 'piece') {
    return PIECE_THEME_LIST.map((theme) => ({
      id: theme.id,
      label: theme.label,
      description: theme.description,
      preview: (
        <span className="theme-preview" aria-hidden>
          <PieceByKey pieceKey="wN" theme={theme.id} size={28} />
          <PieceByKey pieceKey="bK" theme={theme.id} size={28} />
        </span>
      ),
    }))
  }

  return BOARD_THEME_LIST.map((theme) => ({
    id: theme.id,
    label: theme.label,
    description: theme.description,
    preview: (
      <span className="board-preview" aria-hidden>
        <span style={theme.lightSquare as CSSProperties} />
        <span style={theme.darkSquare as CSSProperties} />
        <span style={theme.darkSquare as CSSProperties} />
        <span style={theme.lightSquare as CSSProperties} />
      </span>
    ),
  }))
}

export function ThemePicker(props: Props) {
  const label = props.kind === 'piece' ? 'Piece set' : 'Board'
  const ariaLabel = props.kind === 'piece' ? 'Piece set' : 'Board theme'
  const options = buildOptions(props)

  return (
    <div className="theme-picker">
      <div className="theme-picker-label">{label}</div>
      <div className="theme-picker-options" role="radiogroup" aria-label={ariaLabel}>
        {options.map((option) => {
          const selected = props.value === option.id
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`theme-option ${selected ? 'selected' : ''}`}
              onClick={() => props.onChange(option.id as never)}
            >
              {option.preview}
              <span className="theme-meta">
                <span className="theme-name">{option.label}</span>
                <span className="theme-desc">{option.description}</span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
