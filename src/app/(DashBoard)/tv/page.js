import BrowsePage from "@/components/BrowsePage";

export const revalidate = 3600;
export const metadata = { title: "Serie TV · PopFilm" };

export default function Page() {
  return <BrowsePage type="tv" />;
}
