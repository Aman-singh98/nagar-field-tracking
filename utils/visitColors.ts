import { VisitStatus } from '../types/assignment';

interface VisitStyle {
   background: string;
   text: string;
   border: string;
   label: string;
}

const VISIT_STYLES: Record<string, VisitStyle> = {
   Visited: {
      background: '#dcfce7',
      text: '#15803d',
      border: '#86efac',
      label: 'Visited',
   },

   visited: {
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

   pending: {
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

   skipped: {
      background: '#fee2e2',
      text: '#dc2626',
      border: '#fca5a5',
      label: 'Skipped',
   },
};

/**
 * Returns the full style config for a given visit status.
 * Single source of truth — import this everywhere you render a badge or pin color.
 */
export const getVisitStyle = (status: string): VisitStyle =>
   VISIT_STYLES[status] || {
      background: '#f1f5f9',
      text: '#475569',
      border: '#cbd5e1',
      label: status,
   };

/**
 * Returns just the pin color for the Leaflet map circle/marker.
 */
export const getVisitPinColor = (status: string): string => {
   const map: Record<string, string> = {
      Visited: '#16a34a',
      visited: '#16a34a',

      Pending: '#9ca3af',
      pending: '#9ca3af',

      Missed: '#dc2626',
      skipped: '#dc2626',
   };

   return map[status] || '#9ca3af';
};