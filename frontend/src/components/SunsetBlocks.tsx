// A decorative skyline of square blocks in the sunset colours, on a thin grid.

const COLORS = ["fill-sun-1", "fill-sun-2", "fill-sun-3", "fill-sun-4", "fill-sun-5"]
const ROWS = 10
// How many blocks each column has, counted from the bottom.
const COLUMN_HEIGHTS = [1, 2, 2, 3, 5, 4, 6, 8, 7, 10]

export function SunsetBlocks() {
  return (
    // "slice" fills the whole area and keeps the blocks square, by cutting off the top left.
    <svg aria-hidden viewBox="0 0 10 10" preserveAspectRatio="xMaxYMax slice" className="size-full">
      {COLUMN_HEIGHTS.flatMap((height, x) =>
        Array.from({ length: ROWS }, (_, y) => {
          const filled = ROWS - y <= height
          // Two rows per colour, with the deepest red at the bottom.
          const color = filled ? COLORS[Math.floor(y / 2)] : "fill-strong"
          return (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              className={`${color} stroke-black/10`}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          )
        }),
      )}
    </svg>
  )
}
