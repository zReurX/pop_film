import type { TmdbMedia } from "@/types/tmdb";

interface InfoItemProps {
  label: string;
  value: string | number | null | undefined;
}

function InfoItem({ label, value }: InfoItemProps) {
  if (!value && value !== 0) return null;
  return (
    <div className="space-y-1">
      <h3 className="text-primary text-[10px] uppercase font-black tracking-[0.2em] opacity-70">
        {label}
      </h3>
      <p className="text-sm md:text-base font-bold text-white leading-tight">{value}</p>
    </div>
  );
}

interface HeroDettagliProps {
  movie: TmdbMedia;
}

function HeroDettagli({ movie }: HeroDettagliProps) {
  const isTV = !!movie.first_air_date;

  const formatCurrency = (amount: number | undefined): string | null => {
    if (!amount) return null;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const runtime = movie.runtime
    ? `${movie.runtime} min`
    : movie.episode_run_time?.[0]
    ? `${movie.episode_run_time[0]} min`
    : null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-y-8 gap-x-12 animate-in fade-in slide-in-from-left-4 duration-500">
      <InfoItem label="Stato" value={movie.status === "Released" ? "Rilasciato" : movie.status} />
      <InfoItem label="Durata" value={runtime} />
      <InfoItem label="Lingua Originale" value={movie.original_language?.toUpperCase()} />

      <InfoItem
        label="Generi"
        value={movie.genres?.map((g) => g.name).join(", ")}
      />

      {isTV ? (
        <>
          <InfoItem label="Stagioni" value={movie.number_of_seasons} />
          <InfoItem label="Episodi" value={movie.number_of_episodes} />
          <InfoItem label="Network" value={movie.networks?.map((n) => n.name).join(", ")} />
        </>
      ) : (
        <>
          <InfoItem label="Budget" value={formatCurrency(movie.budget)} />
          <InfoItem label="Incasso" value={formatCurrency(movie.revenue)} />
          <InfoItem label="Data d'uscita" value={movie.release_date} />
        </>
      )}

      <div className="col-span-full border-t border-white/10 pt-6">
        <h3 className="text-primary text-[10px] uppercase font-black tracking-[0.2em] opacity-70 mb-2">
          Produzione
        </h3>
        <div className="flex flex-wrap gap-4">
          {movie.production_companies?.map((company) => (
            <div
              key={company.id}
              className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5"
            >
              {company.logo_path && (
                <img
                  src={`https://image.tmdb.org/t/p/w92${company.logo_path}`}
                  alt={company.name}
                  className="h-4 object-contain brightness-0 invert"
                />
              )}
              <span className="text-xs font-bold text-white/80">{company.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default HeroDettagli;
