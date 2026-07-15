import {
  PIECE_NAMES,
  PROMOTION_PIECES,
  PieceSvg,
  type PieceColor,
  type PieceThemeId,
  type PromotionPiece,
} from '../models'

type Props = {
  color: PieceColor
  themeId: PieceThemeId
  onSelect: (piece: PromotionPiece) => void
  onCancel: () => void
}

export function PromotionPicker({ color, themeId, onSelect, onCancel }: Props) {
  return (
    <div
      className="promotion-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Choose promotion piece"
      onClick={onCancel}
    >
      <div
        className="promotion-dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="promotion-title">Promote pawn</p>
        <div className="promotion-options">
          {PROMOTION_PIECES.map((piece) => (
            <button
              key={piece}
              type="button"
              className="promotion-option"
              onClick={() => onSelect(piece)}
              aria-label={PIECE_NAMES[piece]}
              title={PIECE_NAMES[piece]}
            >
              <PieceSvg
                type={piece}
                color={color}
                theme={themeId}
                size={56}
              />
              <span>{PIECE_NAMES[piece]}</span>
            </button>
          ))}
        </div>
        <button type="button" className="btn ghost promotion-cancel" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  )
}
