export interface Track {
  id: number;
  title: string;
  artist: string;
  genre: string[];
  cover: string;
  rating: number;
  duration: string;
  album: string;
  releaseDate: string;
  description: string;

  source?: 'local' | 'yandex' | 'youtube';
  sourceUrl?: string;
  yandexTrackId?: string;
  yandexAlbumId?: string;
  isFeatured?: boolean;
  featuredOrder?: number;
  isFavorite?: boolean;
  addedAt?: string;
}