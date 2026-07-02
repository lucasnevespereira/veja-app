import { request } from './client';
import { CalendarItem } from '../types/api';

export function getCalendar() {
  return request<{ items: CalendarItem[] }>('/me/calendar');
}
