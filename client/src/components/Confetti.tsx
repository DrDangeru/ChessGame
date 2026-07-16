import { useMemo } from 'react'

const COLORS = ['#6ea8ff', '#3dd68c', '#ffd54f', '#ff6b7a', '#c084fc', '#ffffff']

type Props = {
  active: boolean
}

export function Confetti({ active }: Props) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 7) % 100}%`,
        delay: `${(i % 12) * 0.08}s`,
        duration: `${2.2 + (i % 5) * 0.25}s`,
        color: COLORS[i % COLORS.length],
        size: 6 + (i % 5),
        rotate: i * 37,
      })),
    [],
  )

  if (!active) return null

  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
            background: p.color,
            width: p.size,
            height: p.size * 0.55,
            ['--spin' as string]: `${p.rotate}deg`,
          }}
        />
      ))}
    </div>
  )
}
