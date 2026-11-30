import { AgriculturalTask } from '../types';

const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:3001';

export interface CalendarEntry {
  monthDay: string;
  title: string;
  titleHindi: string;
  description: string;
  taskType: string;
  priority: string;
}

export class CalendarService {
  async fetchCalendar(crop: string, season: string): Promise<CalendarEntry[]> {
    const params = new URLSearchParams({ crop, season });
    const res = await fetch(`${API_BASE}/api/calendar?${params}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.entries ?? [];
  }

  toAgriculturalTasks(entries: CalendarEntry[]): AgriculturalTask[] {
    const year = new Date().getFullYear();
    return entries.map((e, idx) => {
      const [month, day] = e.monthDay.split('-').map((n) => parseInt(n, 10));
      const dueDate = new Date(year, (month ?? 1) - 1, day ?? 1);
      return {
        id: `cal_${idx}_${e.monthDay}`,
        title: e.title,
        titleHindi: e.titleHindi,
        description: e.description,
        type: e.taskType as AgriculturalTask['type'],
        dueDate,
        priority: e.priority as AgriculturalTask['priority'],
        completed: false,
      };
    });
  }
}