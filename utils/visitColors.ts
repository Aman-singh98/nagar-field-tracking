// utils/visitColors.ts
import { VisitStatus } from '../types/assignment';

interface VisitStyle {
   background: string;
   border: string;
   text: string;
   label: string;
}

const VISIT_STYLES: Record<VisitStatus, VisitStyle> = {
   visited: {
      background: '#DCFCE7',
      border: '#86EFAC',
      text: '#15803D',
      label: 'Visited',
   },
   pending: {
      background: '#f3f4f6',
      border: '#d1d5db',
      text: '#6b7280',
      label: 'Pending',
   },
   skipped: {
      background: '#FEE2E2',
      border: '#FCA5A5',
      text: '#DC2626',
      label: 'Skipped',
   },
};

export const getVisitStyle = (status: VisitStatus): VisitStyle => {
   return VISIT_STYLES[status] ?? VISIT_STYLES['pending'];
};

// Pin colors for Leaflet map markers
export const getVisitPinColor = (status: VisitStatus): string => {
   const colors: Record<VisitStatus, string> = {
      visited: '#16a34a',
      pending: '#9ca3af',
      skipped: '#dc2626',
   };
   return colors[status] ?? colors['pending'];
};
