import { tmdbImageUrl } from './tmdbImage';

export default function loaderImage({ src }) {
  return tmdbImageUrl(src, 'w342');
}