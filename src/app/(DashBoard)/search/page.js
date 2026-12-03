import { Suspense } from "react";
import SearchView from "./SearchView";

export const metadata = { title: "Cerca · PopFilm" };

export default function Page() {
  return (
    <main className="pt-6 md:pt-10">
      <Suspense fallback={null}>
        <SearchView />
      </Suspense>
    </main>
  );
}
