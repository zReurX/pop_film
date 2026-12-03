import DetailView, { detailMetadata } from "@/components/detail/DetailView";

export const revalidate = 3600;
// rendered on first visit, then cached for an hour (ISR)
export const generateStaticParams = () => [];

export async function generateMetadata({ params }) {
  const { id } = await params;
  return detailMetadata("movie", id);
}

export default async function Page({ params }) {
  const { id } = await params;
  return <DetailView type="movie" id={id} />;
}
