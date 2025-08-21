import { format, isWeekend, addBusinessDays, differenceInBusinessDays } from 'date-fns';

export function formatDate(date: Date | string, formatString: string = 'yyyy-MM-dd'): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, formatString);
}

export function getDateKey(date: Date = new Date()): string {
  return format(date, 'yyyyMMdd');
}

export function formatTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'HH:mm');
}

export function formatDateTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'MMM dd, yyyy HH:mm');
}

export function calculateBusinessDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  // Add 1 to include both start and end dates
  return differenceInBusinessDays(end, start) + 1;
}

export function isBusinessDay(date: Date): boolean {
  return !isWeekend(date);
}

export function getNextBusinessDay(date: Date): Date {
  return addBusinessDays(date, 1);
}

export function getTodayKey(): string {
  return getDateKey(new Date());
}

export function isToday(dateKey: string): boolean {
  return dateKey === getTodayKey();
}