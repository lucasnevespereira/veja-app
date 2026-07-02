import { request } from './client';
import { ExploreSection } from '../types/api';

export function getExplore() {
  return request<{ sections: ExploreSection[] }>('/explore');
}
