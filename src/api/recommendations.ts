import { request } from './client';
import { Recommendation } from '../types/api';

export function getRecommendations(prompt: string) {
  return request<{ results: Recommendation[] }>('/recommendations', {
    method: 'POST',
    body: JSON.stringify({ prompt }),
  });
}
