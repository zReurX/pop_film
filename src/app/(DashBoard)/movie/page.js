import BrowsePage from "@/components/BrowsePage";

export const revalidate = 3600;
export const metadata = { title: "Film · PopFilm" };

export default function Page() {
  return <BrowsePage type="movie" />;
}
