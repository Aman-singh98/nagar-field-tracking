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
 * Call this hook once in the HomeScreen or a duty-active layout.
 * It connects the socket on Start Duty and disconnects on End Duty.
 *
 * @param isDutyActive - connect socket only when duty is running
 */
export const useVisitSocket = (isDutyActive: boolean): void => {
   const updateCenterVisitStatus = useAssignmentStore(
      (s) => s.updateCenterVisitStatus,
   );

   // Stable ref so the handler never re-subscribes on re-renders
   const handlerRef = useRef<(payload: VisitUpdatedPayload) => void>(
      () => undefined,
   );

   handlerRef.current = (payload: VisitUpdatedPayload) => {
      if (payload.status !== 'visited') return;

      // 1. Update center badge in the store (triggers re-render in HomeScreen)
      updateCenterVisitStatus(payload.centerId, 'visited', payload.visitedAt);

      // 2. Show toast notification
      toastService.show({
         type: 'success',
         message: `Center visited: ${payload.centerName}`,
         duration: 3500,
      });
   };

   useEffect(() => {
      if (!isDutyActive) {
         socketService.disconnect();
         return;
      }

      socketService.connect();

      const stableHandler = (payload: VisitUpdatedPayload) =>
         handlerRef.current(payload);

      socketService.on('visit:updated', stableHandler);

      return () => {
         socketService.off('visit:updated', stableHandler);
         // DO NOT disconnect here — disconnect only on End Duty
      };
   }, [isDutyActive]);
};
