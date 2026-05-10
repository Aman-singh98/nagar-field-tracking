import { VisitStatus } from '../types/assignment';

interface VisitStyle {
   background: string;
   text: string;
   border: string;
   label: string;
}

const VISIT_STYLES: Record<VisitStatus, VisitStyle> = {
   Visited: {
      background: '#dcfce7',
      text: '#15803d',
      border: '#86efac',
      label: 'Visited',
   },
   Pending: {
      background: '#f3f4f6',
      text: '#6b7280',
      border: '#d1d5db',
      label: 'Pending',
   },
   Missed: {
      background: '#fee2e2',
      text: '#dc2626',
      border: '#fca5a5',
      label: 'Missed',
   },
};

/**
 * Returns the full style config for a given visit status.
 * Single source of truth — import this everywhere you render a badge or pin color.
 */
export const getVisitStyle = (status: VisitStatus): VisitStyle =>
   VISIT_STYLES[status];

/**
 * Returns just the pin color for the Leaflet map circle/marker.
 */
export const getVisitPinColor = (status: VisitStatus): string => {
   const map: Record<VisitStatus, string> = {
      Visited: '#16a34a',
      Pending: '#9ca3af',
      Missed: '#dc2626',
   };
   return map[status];
};

/**
 * Common API error structure.
 */
export interface ApiError {
   message: string;
   status: number;
   code?: string;
}