import { request } from './client';
import { Episode, Title, TrackedTitle } from '../types/api';

export function searchTitles(query: string) {
  return request<{ results: Title[] }>(`/search?q=${encodeURIComponent(query)}`);
}

export function getTitle(id: string) {
  return request<{ title: TrackedTitle; episodes: Episode[] }>(`/titles/${id}`);
}
