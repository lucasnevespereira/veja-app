export type TitleType = 'movie' | 'tv' | 'anime';
export type TitleCategory = 'movie' | 'tv_show' | 'anime' | 'k_drama';
export type TrackingStatus = 'watching' | 'watchlist' | 'completed' | 'dropped';

export type Title = {
  id: string;
  externalId: string;
  externalSource: string;
  title: string;
  originalTitle: string;
  type: TitleType;
  category: TitleCategory;
  overview: string;
  posterUrl: string;
  backdropUrl: string;
  year: number;
  genres: string[];
};

export type Episode = {
  id: string;
  titleId: string;
  seasonNumber: number;
  episodeNumber: number;
  name: string;
  overview: string;
  airDate: string | null;
  runtimeMinutes: number;
};

export type UserTitle = {
  id: string;
  userId: string;
  titleId: string;
  status: TrackingStatus;
  favorite: boolean;
  rating: number | null;
  currentSeason: number;
  currentEpisode: number;
};

export type TrackedTitle = Title & {
  tracking?: UserTitle;
  nextEpisode?: Episode;
};

export type Recommendation = {
  title: Title;
  matchScore: number;
  reason: string;
  tags: string[];
};

export type ExploreSection = {
  id: string;
  title: string;
  titles: Title[];
};

export type CalendarItem = {
  title: Title;
  episode: Episode;
  trackingStatus: TrackingStatus;
  section: 'Today' | 'This Week' | 'Upcoming';
  airDate: string;
};

export type ProfileStats = {
  showsWatched: number;
  moviesWatched: number;
  episodesWatched: number;
  favorites: number;
  completedTitles: number;
  watchlistTitles: number;
  watchingTitles: number;
  totalTitles: number;
};

export type User = {
  id: string;
  username: string;
  avatarUrl: string;
};
