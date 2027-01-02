// A decorative skyline of blocks in the sunset colours, two rows per colour.

const ROW_COLORS = ["bg-sun-1", "bg-sun-2", "bg-sun-3", "bg-sun-4", "bg-sun-5"].flatMap((color) => [color, color])
// How many blocks each of the 12 columns has, counted from the bottom.
const COLUMN_HEIGHTS = [1, 2, 2, 3, 5, 4, 6, 7, 6, 8, 10, 9]

export function SunsetBlocks() {
  return (
    <div aria-hidden className="grid h-full grid-cols-12 grid-rows-10">
      {ROW_COLORS.flatMap((color, row) =>
        COLUMN_HEIGHTS.map((height, column) => {
          const filled = ROW_COLORS.length - row <= height
          return <div key={`${row}-${column}`} className={filled ? color : undefined} />
        }),
      )}
    </div>
  )
}
