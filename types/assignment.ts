import { LatLng } from './location';

export type VisitStatus = 'Visited' | 'Pending' | 'Missed';

export interface RouteCenter {
   id: string;
   name: string;
   latitude: number;
   longitude: number;
   geofenceRadius: number; // in meters
   visitStatus: VisitStatus;
   visitedAt?: string; // ISO 8601
}

export interface Assignment {
   id: string;
   title: string;
   employeeId: string;
   employeeName: string;
   date: string; // YYYY-MM-DD
   status: 'Active' | 'Completed' | 'Pending';
   routeCenters: RouteCenter[];
}

export interface AssignmentsResponse {
   data: Assignment[];
}

export interface AssignmentResponse {
   data: Assignment;
}