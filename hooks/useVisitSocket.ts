// hooks/useVisitSocket.ts
// F017 — In-app visit confirmation via socket events
// SRP: Only manages socket subscription for visit updates.
//      Toast display is delegated to ToastService (SRP).
//      Store updates are delegated to assignmentStore (SRP).

import { useEffect, useRef } from 'react';
import { socketService, VisitUpdatedPayload } from '../services/socketService';
import { useAssignmentStore } from '../store/assignmentStore';
import { toastService } from '../services/toastService';

/**
 * Call this hook once in the AssignmentDetailScreen or a duty-active layout.
 * It connects the socket on Start Duty and disconnects on End Duty.
 *
 * @param assignmentId - the ID of the assignment to listen for
 * @param isDutyActive - connect socket only when duty is running
 */

export const useVisitSocket = (
   assignmentId: string | null | undefined,
): void => {
   const updateCenterVisitStatus = useAssignmentStore(
      (s) => s.updateCenterVisitStatus,
   );

   const handlerRef = useRef<(payload: VisitUpdatedPayload) => void>(() => undefined);

   handlerRef.current = (payload: VisitUpdatedPayload) => {
      console.log('[Socket] visit:updated received', payload);
      if (assignmentId && payload.assignmentId !== assignmentId) return;
      if (payload.status !== 'visited') return;
      updateCenterVisitStatus(payload.centerId, 'Visited', payload.visitedAt);
      toastService.show({
         type: 'success',
         message: `Center visited: ${payload.centerName}`,
         duration: 3500,
      });
   };

   useEffect(() => {
      if (!assignmentId) return; // only guard: need a valid assignment

      console.log('[useVisitSocket] Connecting for assignment:', assignmentId);
      socketService.connect();

      const stableHandler = (payload: VisitUpdatedPayload) => handlerRef.current(payload);
      socketService.on('visit:updated', stableHandler);

      return () => {
         socketService.off('visit:updated', stableHandler);
         socketService.disconnect();
      };
   }, [assignmentId]); // re-run only if assignmentId changes
};


// export const useVisitSocket = (
//    assignmentId: string | null | undefined,
//    isDutyActive: boolean,
// ): void => {
//    const updateCenterVisitStatus = useAssignmentStore(
//       (s) => s.updateCenterVisitStatus,
//    );

//    // Stable ref so the handler never re-subscribes on re-renders
//    const handlerRef = useRef<(payload: VisitUpdatedPayload) => void>(
//       () => undefined,
//    );

//    handlerRef.current = (payload: VisitUpdatedPayload) => {
//       // 1. Only process if it matches the current assignment
//       if (assignmentId && payload.assignmentId !== assignmentId) return;
      
//       // 2. Only process 'visited' events (server sends lowercase)
//       if (payload.status !== 'visited') return;

//       // 3. Update center badge in the store with PascalCase status
//       //    We normalize 'visited' -> 'Visited' here because the UI expects PascalCase.
//       updateCenterVisitStatus(payload.centerId, 'Visited', payload.visitedAt);

//       // 4. Show toast notification
//       toastService.show({
//          type: 'success',
//          message: `Center visited: ${payload.centerName}`,
//          duration: 3500,
//       });
//    };

//    useEffect(() => {
//       console.log('[useVisitSocket] useEffect triggered, isDutyActive:', isDutyActive);
      
//       if (!isDutyActive) {
//          console.log('[useVisitSocket] Duty not active, disconnecting socket...');
//          socketService.disconnect();
//          return;
//       }

//       console.log('[useVisitSocket] Duty active, connecting socket...');
//       socketService.connect();

//       const stableHandler = (payload: VisitUpdatedPayload) =>
//          handlerRef.current(payload);

//       socketService.on('visit:updated', stableHandler);

//       return () => {
//          console.log('[useVisitSocket] Cleaning up listener');
//          socketService.off('visit:updated', stableHandler);
//       };
//    }, [isDutyActive]);
// };
