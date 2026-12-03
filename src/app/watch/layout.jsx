// The player fills the viewport exactly: fixed + overflow-hidden, so neither
// the scrollbar width (w-screen) nor the video's baseline gap can add scrolling.
export default function WatchLayout({ children }) {
  return <div className="fixed inset-0 overflow-hidden bg-black">{children}</div>;
}
