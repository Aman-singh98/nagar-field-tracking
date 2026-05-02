// types/map.types.ts
// Shared types for Week 20 map features.
// Keep separate from assignment.ts to avoid circular deps.

export interface SessionSummary {
   assignmentId: string;
   durationMs: number;
   distanceKm: number;
   centersVisited: number;
   centersTotal: number;
   startedAt: string;
   completedAt: string;
}

export interface HistorySession {
   id: string;
   date: string;           // 'YYYY-MM-DD'
   hoursWorked: number;
   distanceKm: number;
   centersVisited: number;
   centersTotal: number;
   centers: HistoryCenter[];
}

export interface HistoryCenter {
   id: string;
   name: string;
   address: string;
   visitStatus: string;    // 'visited' | 'pending' | 'skipped' | 'missed'
   visitedAt: string | null;
}
