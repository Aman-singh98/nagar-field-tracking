// hooks/useVisitSocket.ts
// F017 — In-app visit confirmation via socket events
// SRP: Only manages socket subscription for visit updates.
//      Toast display is delegated to ToastService (SRP).
//      Store updates are delegated to assignmentStore (SRP).

import { useEffect, useRef } from 'react';
import { socketService, VisitUpdatedPayload } from '../services/socketService';
import { useAssignmentStore } from '../store/assignmentStore';
import { toastService } from '../services/toastService';

export const useVisitSocket = (
   assignmentId: string | null | undefined,
   isDutyActive: boolean,
): void => {
   const updateCenterVisitStatus = useAssignmentStore(
      (s) => s.updateCenterVisitStatus,
   );

   const handlerRef = useRef<(payload: VisitUpdatedPayload) => void>(() => undefined);

   handlerRef.current = (payload: VisitUpdatedPayload) => {
      console.log('[Socket] visit:updated received', payload);

      // Different assignment ka event — ignore karo
      if (assignmentId && payload.assignmentId !== assignmentId) return;

      // Backend ne visit reject kiya (e.g. minimum stay not met)
      if ((payload as any).rejected === true) {
         console.log('[Socket] Visit rejected:', (payload as any).rejectionReason);
         updateCenterVisitStatus(payload.centerId, 'pending', null);   // lowercase
         toastService.show({
            type: 'error',
            message: `Visit rejected: ${(payload as any).rejectionReason ?? 'Try again'}`,
            duration: 4000,
         });
         return;
      }

      const isVisited =
         payload.status === 'visited' ||
         (payload as any).outOfSequence === false;

      if (!isVisited) {
         console.log('[Socket] visit:updated ignored — not a visited event', payload);
         return;
      }

      updateCenterVisitStatus(
         payload.centerId,
         'visited',                                                      // lowercase
         payload.visitedAt ?? (payload as any).timestamp ?? new Date().toISOString(),
      );

      toastService.show({
         type: 'success',
         message: `✅ ${payload.centerName} visited`,
         duration: 3500,
      });
   };

   useEffect(() => {
      console.log('[useVisitSocket] triggered — assignmentId:', assignmentId, 'isDutyActive:', isDutyActive);

      if (!assignmentId || !isDutyActive) {
         console.log('[useVisitSocket] Skipping — disconnecting if connected');
         socketService.disconnect();
         return;
      }

      console.log('[useVisitSocket] Connecting socket for assignment:', assignmentId);
      socketService.connect();

      const stableHandler = (payload: VisitUpdatedPayload) => handlerRef.current(payload);
      socketService.on('visit:updated', stableHandler);

      return () => {
         console.log('[useVisitSocket] Cleanup — removing listener + disconnecting');
         socketService.off('visit:updated', stableHandler);
         socketService.disconnect();
      };
   }, [assignmentId, isDutyActive]);
};
