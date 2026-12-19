// Arrow moves, row by row (norigin's own search jumps to whatever is nearest:
// the sticky header from any row, or the next rail at the end of a row).
// Positions are page positions; the sticky header counts as the top of the
// page, so it is reached only from the first row.
const box = (el, pinned) => {
  const r = el.getBoundingClientRect();
  const y = r.top + (pinned || el.closest("header") ? 0 : scrollY);
  return { el, top: y, bottom: y + r.height, cx: r.left + r.width / 2, cy: y + r.height / 2 };
};
export function pick(cur, dir, all, pinned = false) {
  const c = box(cur, pinned);
  const others = all.filter((el) => el !== cur).map((el) => box(el, pinned));
  const nearestX = (list) => list.sort((a, b) => Math.abs(a.cx - c.cx) - Math.abs(b.cx - c.cx))[0];
  if (dir === "left" || dir === "right") {
    // same row only: at the end of a rail the focus stays put
    const sign = dir === "right" ? 1 : -1;
    const row = others.filter((o) => o.cy >= c.top && o.cy <= c.bottom && (o.cx - c.cx) * sign > 1);
    return row.sort((a, b) => (a.cx - b.cx) * sign)[0]?.el;
  }
  const down = dir === "down";
  // by centre, so rows that overlap a little (controls sliding in) still count
  const ahead = others.filter((o) => (down ? o.cy > c.bottom : o.cy < c.top));
  if (!ahead.length) return null;
  // the next row: the closest element, plus everything on its line
  const gap = (o) => (down ? o.top - c.bottom : c.top - o.bottom);
  const first = ahead.reduce((a, b) => (gap(b) < gap(a) ? b : a));
  return nearestX(ahead.filter((o) => o.cy >= first.top && o.cy <= first.bottom))?.el;
}
