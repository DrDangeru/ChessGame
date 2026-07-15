import { PieceByKey } from '../models'
import { PIECE_THEME_LIST, type PieceThemeId } from '../models/themes'

type Props = {
  value: PieceThemeId
  onChange: (id: PieceThemeId) => void
}

export function PieceThemePicker({ value, onChange }: Props) {
  return (
    <div className="theme-picker">
      <div className="theme-picker-label">Piece set</div>
      <div className="theme-picker-options" role="radiogroup" aria-label="Piece set">
        {PIECE_THEME_LIST.map((theme) => {
          const selected = value === theme.id
          return (
            <button
              key={theme.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`theme-option ${selected ? 'selected' : ''}`}
              onClick={() => onChange(theme.id)}
            >
              <span className="theme-preview" aria-hidden>
                <PieceByKey pieceKey="wN" theme={theme.id} size={28} />
                <PieceByKey pieceKey="bK" theme={theme.id} size={28} />
              </span>
              <span className="theme-meta">
                <span className="theme-name">{theme.label}</span>
                <span className="theme-desc">{theme.description}</span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
