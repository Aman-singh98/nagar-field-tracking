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
      // Different assignment ka event — ignore karo
      if (assignmentId && payload.assignmentId !== assignmentId) return;

      // Backend ne visit reject kiya (e.g. minimum stay not met)
      if ((payload as any).rejected === true) {
         updateCenterVisitStatus(payload.centerId, 'pending', null);   // lowercase
         toastService.show({
            type: 'error',
            message: `Visit rejected: ${(payload as any).rejectionReason ?? 'Try again'}`,
            duration: 4000,
         });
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
      if (!assignmentId || !isDutyActive) {
         socketService.disconnect();
         return;
      }

      socketService.connect();

      const stableHandler = (payload: VisitUpdatedPayload) => handlerRef.current(payload);
      socketService.on('visit:updated', stableHandler);

      return () => {
         socketService.off('visit:updated', stableHandler);
         socketService.disconnect();
      };
   }, [assignmentId, isDutyActive]);
};
