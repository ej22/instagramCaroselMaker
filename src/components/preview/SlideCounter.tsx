interface Props {
  current: number
  total: number
}

export default function SlideCounter({ current, total }: Props) {
  if (total === 0) return null
  return (
    <div className="flex gap-1.5 items-center">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`rounded-full transition-all ${i === current ? 'w-5 h-2 bg-white' : 'w-2 h-2 bg-white/30'}`}
        />
      ))}
    </div>
  )
}
