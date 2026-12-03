// Remounts on every navigation, so each page rises in once.
export default function Template({ children }) {
  return <div className="page-enter">{children}</div>;
}
