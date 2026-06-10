import { LatLng } from './location';

export type VisitStatus = 'visited' | 'pending' | 'skipped';

export interface RouteCenter {
   id: string;
   name: string;
   latitude: number;
   longitude: number;
   geofenceRadius: number; // in meters
   visitStatus: VisitStatus;
   visitedAt: string | null;
   note?: string | null;
   order?: number;
   address?: string;
}

export interface Assignment {
   id: string;
   title: string;
   employeeId: string;
   employeeName: string;
   date: string; // YYYY-MM-DD
   status: 'pending' | 'in_progress' | 'completed' | 'skipped';
   routeCenters: RouteCenter[];
   startedAt: string | null;
   completedAt: string | null;
}

export interface AssignmentsResponse {
   data: Assignment[];
}

export interface AssignmentResponse {
   data: Assignment;
}
