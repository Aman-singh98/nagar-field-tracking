// hooks/useEndDuty.ts
// F019 — Calls end-duty API, transforms response into SessionSummary,
//         stores it for the modal, and disconnects socket.

import { useState, useCallback } from 'react';
import { endAssignment } from '../api/assignments';
import { useAssignmentStore } from '../store/assignmentStore';
import { useTrackingStore } from '../store/trackingStore';
import { socketService } from '../services/socketService';
import { SessionSummary } from '../types/map.types';

interface EndDutyState {
   handleEndDuty: () => Promise<void>;
   isEnding: boolean;
}

export const useEndDuty = (): EndDutyState => {
   const [isEnding, setIsEnding] = useState(false);

   // activeAssignment is set by fetchAssignment inside useAssignment hook —
   // which AssignmentDetailScreen calls on mount. So this will always be
   // populated when the End Duty button is visible.
   const assignment        = useAssignmentStore((s) => s.activeAssignment);
   const setSessionSummary = useAssignmentStore((s) => s.setSessionSummary);
   const clearActiveAssignment = useAssignmentStore((s) => s.clearActiveAssignment);
   const stopTracking      = useTrackingStore((s) => s.stopTracking);

   const handleEndDuty = useCallback(async () => {
      if (!assignment || isEnding) return;

      setIsEnding(true);
      try {
         // 1. Call API — backend returns session stats
         const response = await endAssignment(assignment.id);

         // 2. Build SessionSummary from response
         // Backend VISIT_STATUS.VISITED = 'visited' (lowercase)
         const summary: SessionSummary = {
            assignmentId:   assignment.id,
            durationMs:     response.durationMs     ?? 0,
            distanceKm:     response.distanceKm     ?? 0,
            centersVisited: response.centersVisited  ??
               assignment.routeCenters.filter((c) => c.visitStatus === 'visited').length,
            centersTotal:   response.centersTotal    ?? assignment.routeCenters.length,
            startedAt:      assignment.startedAt     ?? new Date().toISOString(),
            completedAt:    response.completedAt     ?? new Date().toISOString(),
         };

         // 3. Disconnect socket — duty is over
         socketService.disconnect();

         // 4. Stop background location tracking
         await stopTracking();

         // 5. Store summary → triggers SessionSummaryModal
         setSessionSummary(summary);

         // 6. Clear active assignment from store
         clearActiveAssignment();
      } catch (err: unknown) {
         const message = err instanceof Error ? err.message : 'Failed to end duty';
         throw new Error(message);
      } finally {
         setIsEnding(false);
      }
   }, [assignment, isEnding, setSessionSummary, clearActiveAssignment, stopTracking]);

   return { handleEndDuty, isEnding };
};
