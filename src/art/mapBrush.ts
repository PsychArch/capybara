/** A filled circle with an optional outline, for icons on the park map. */
export function dot(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  stroke = '',
  line = 0.8,
) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fillStyle = fill
  c.fill()
  if (!stroke) return
  c.strokeStyle = stroke
  c.lineWidth = line
  c.stroke()
}
