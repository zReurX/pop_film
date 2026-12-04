import { type GenericMedia } from "@/types/tmdb";

interface InfoItemProps {
  readonly label: string;
  readonly value?: string | number | null;
}

function InfoItem({ label, value }: InfoItemProps) {
  if (!value && value !== 0) return null;
  return (
    <div className="space-y-1">
      <h3 className="text-primary text-[10px] uppercase font-black tracking-[0.2em] opacity-70">
        {label}
      </h3>
      <p className="text-sm md:text-base font-bold leading-tight">{value}</p>
    </div>
  );
}

function HeroDettagli({
  movie,
}: {
  readonly movie: GenericMedia;
}) {
  const formatCurrency = (amount: number | undefined): string | null => {
    if (!amount) return null;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const isTV = movie.media_type === "tv";

  const runtime = !isTV && "runtime" in movie && movie.runtime
    ? `${movie.runtime} min`
    : isTV && "episode_run_time" in movie && movie.episode_run_time?.[0]
      ? `${movie.episode_run_time[0]} min`
      : null;

  return (
    <div className="flex-1">
      <div className="max-w-2xl grid grid-cols-2 md:grid-cols-3 gap-y-8 gap-x-12 animate-in fade-in slide-in-from-left-4 duration-500">
        <InfoItem
          label="Stato"
          value={movie.status === "Released" ? "Rilasciato" : movie.status}
        />
        <InfoItem label="Durata" value={runtime} />
        <InfoItem
          label="Lingua Originale"
          value={movie.original_language?.toUpperCase()}
        />

        <InfoItem
          label="Generi"
          value={movie.genres?.map((g: any) => g.name).join(", ")}
        />

        {isTV ? (
          <>
            <InfoItem label="Stagioni" value={"number_of_seasons" in movie ? movie.number_of_seasons : null} />
            <InfoItem label="Episodi" value={"number_of_episodes" in movie ? movie.number_of_episodes : null} />
            <InfoItem
              label="Network"
              value={"networks" in movie ? movie.networks?.map((n: any) => n.name).join(", ") : null}
            />
          </>
        ) : (
          <>
            <InfoItem label="Budget" value={"budget" in movie ? formatCurrency(movie.budget) : null} />
            <InfoItem label="Incasso" value={"revenue" in movie ? formatCurrency(movie.revenue) : null} />
            <InfoItem label="Data d'uscita" value={"release_date" in movie ? movie.release_date : null} />
          </>
        )}

        <div className="col-span-full border-t border-primary/50 pt-6">
          <h3 className="text-primary text-[10px] uppercase font-black tracking-[0.2em] opacity-70 mb-2">
            Produzione
          </h3>
          <div className="flex flex-wrap gap-4">
            {movie.production_companies?.map((company: any) => (
              <div
                key={company.id}
                className="flex items-center gap-2 bg-primary px-3 py-1.5 rounded-lg border border-accent/5"
              >
                {company.logo_path && (
                  <img
                    src={`https://image.tmdb.org/t/p/w92${company.logo_path}`}
                    alt={company.name}
                    className="h-4 object-contain invert dark:invert-0"
                  />
                )}
                <span className="text-xs font-bold text-primary-foreground">
                  {company.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroDettagli;
