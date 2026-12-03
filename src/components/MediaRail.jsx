import Rail from "./Rail";
import CardFilm from "./CardFilm";

export default function MediaRail({ title, items, type, showType = false }) {
  return (
    <Rail title={title}>
      {items.map((m) => (
        <CardFilm key={`${m.media_type ?? type}-${m.id}`} media={m} type={type} showType={showType} />
      ))}
    </Rail>
  );
}
