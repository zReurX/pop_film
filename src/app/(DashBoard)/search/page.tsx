import { SearchMovies } from "./SearchMovies";
import CardFilm from "@/components/CardFilm";

type SearchParams = Promise<{ [key: string]: string | undefined }>


export default async function Page({searchParams}: {searchParams: SearchParams}) {
  const {q: query} = await searchParams;
  const serachState = query ? await SearchMovies(query) : [];

  return (
    <>
      <h1 className="text-2xl font-bold mb-4">Risultati della ricerca</h1>
      {serachState.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-8 mx-2 md:mb-20">
          {serachState.map((movie) => (
            <CardFilm key={movie.id} media={movie} />
          ))}
        </div>
      ) : (
        <p>Nessun risultato trovato.</p>
      )}
    </>
  );
}
