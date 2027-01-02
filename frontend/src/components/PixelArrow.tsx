/** An arrow head drawn with five squares, to match the blocks of the login page. */
export function PixelArrow({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 3 5" fill="currentColor" shapeRendering="crispEdges" className={className}>
      <path d="M0 0h1v1H0zM1 1h1v1H1zM2 2h1v1H2zM1 3h1v1H1zM0 4h1v1H0z" />
    </svg>
  )
}
