import { format, parseISO, isToday, isYesterday } from 'date-fns';

/**
 * Formats an ISO date string to a readable label.
 * e.g. "2024-04-11T10:30:00Z" → "Apr 11, 2024"
 */
export const formatDisplayDate = (iso: string): string =>
   format(parseISO(iso), 'MMM d, yyyy');

/**
 * Formats a date object to YYYY-MM-DD for API query params.
 */
export const formatApiDate = (date: Date): string =>
   format(date, 'yyyy-MM-dd');

/**
 * Returns a human-readable relative label for assignment list headers.
 * e.g. "Today", "Yesterday", or "Apr 9, 2024"
 */
export const formatRelativeDate = (dateStr: string): string => {
   const date = parseISO(dateStr);
   if (isToday(date)) return 'Today';
   if (isYesterday(date)) return 'Yesterday';
   return format(date, 'MMM d, yyyy');
};

/**
 * Formats an ISO timestamp to a short time string.
 * e.g. "10:30 AM"
 */
export const formatTime = (iso: string): string =>
   format(parseISO(iso), 'h:mm a');

/**
 * Returns how many seconds ago a timestamp was.
 */
export const secondsAgo = (iso: string): number =>
   Math.floor((Date.now() - parseISO(iso).getTime()) / 1000);
