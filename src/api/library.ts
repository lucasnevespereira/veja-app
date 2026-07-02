import { request } from './client';
import { ProfileStats, TrackedTitle, User } from '../types/api';

export function getLibrary() {
  return request<{ user: User; stats: ProfileStats; items: TrackedTitle[] }>('/me/library');
}
