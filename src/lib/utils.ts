import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const TMDB_BASE_URL = 'https://image.tmdb.org/t/p';

export function tmdbImageUrl(file_path?: string, file_size: 'original' | 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780' | 'w1280' = 'original') {
  if (!file_path) return null;
  return `${TMDB_BASE_URL}/${file_size}${file_path}`;
}
