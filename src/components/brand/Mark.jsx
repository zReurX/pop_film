// PopFilm mark: a popcorn bucket with a play button, on a red tile. Plain SVG
// elements only, so the same component renders in pages and in next/og images.
export const BRAND_RED = "#D61F30";

export default function Mark({ size = 32, color = BRAND_RED, style, className, title }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      style={style}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <rect width="64" height="64" rx="16" fill={color} />
      {/* popcorn */}
      <circle cx="22" cy="19" r="6" fill="#fff" />
      <circle cx="32" cy="15" r="7" fill="#fff" />
      <circle cx="42" cy="19" r="6" fill="#fff" />
      {/* bucket with the play button cut in */}
      <path d="M14 24H50L46 52Q45.6 54 43.6 54H20.4Q18.4 54 18 52Z" fill="#fff" />
      <path d="M28.5 32.5V45.5L39.5 39Z" fill={color} />
    </svg>
  );
}
