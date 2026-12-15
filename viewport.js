// Orthographic rays projected onto level ground form a rotated rectangle.
// Separating axes avoid fetching the empty corners of its bounding box.
export function visibleCells(cells, corners) {
  const axes = [[1,0], [0,1], ...corners.slice(1,3).map(([x,y],i) => {
    const dx = x - corners[i][0], dy = y - corners[i][1];
    const length = Math.hypot(dx,dy);
    return [dx/length, dy/length];
  })];
  const ranges = axes.map(([a,b]) => {
    const dots = corners.map(([x,y]) => x*a + y*b);
    const radius = 500 * (Math.abs(a) + Math.abs(b));
    return [a,b,Math.min(...dots)-radius, Math.max(...dots)+radius];
  });
  return cells.filter(cell => {
    const x = cell.x*1000-3500, y = cell.y*1000-3500;
    return ranges.every(([a,b,min,max]) => x*a+y*b>min && x*a+y*b<max);
  });
}
