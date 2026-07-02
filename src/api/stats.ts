import { request } from './client';
import { ProfileStats, User } from '../types/api';

export function getStats() {
  return request<{ user: User; stats: ProfileStats }>('/me/stats');
}
