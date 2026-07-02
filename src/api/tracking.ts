import { request } from './client';
import { TrackingStatus, TrackedTitle, UserTitle } from '../types/api';

export function getMyList() {
  return request<{ items: TrackedTitle[] }>('/me/list');
}

export function trackTitle(payload: { titleId: string; status: TrackingStatus; favorite?: boolean }) {
  return request<{ tracking: UserTitle }>('/me/titles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function patchTracking(titleId: string, payload: { status?: TrackingStatus; favorite?: boolean; rating?: number }) {
  return request<{ tracking: UserTitle }>(`/me/titles/${titleId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function removeTracking(titleId: string) {
  return request<void>(`/me/titles/${titleId}`, { method: 'DELETE' });
}

export function progressNext(titleId: string) {
  return request<{ tracking: UserTitle }>(`/me/titles/${titleId}/progress/next`, { method: 'POST' });
}
