// hooks/useAssignment.ts
// Wraps assignmentStore.fetchAssignment for the AssignmentDetailScreen.

import { useEffect, useCallback } from 'react';
import { useAssignmentStore } from '../store/assignmentStore';
import { Assignment } from '../types/assignment';

interface UseAssignmentResult {
   assignment: Assignment | null;
   isLoading: boolean;
   error: string | null;
   refetch: () => void;
}

export const useAssignment = (id: string): UseAssignmentResult => {
   const activeAssignment = useAssignmentStore(s => s.activeAssignment);
   const isLoading = useAssignmentStore(s => s.isLoadingDetail);
   const error = useAssignmentStore(s => s.detailError);
   const fetchAssignment = useAssignmentStore(s => s.fetchAssignment);

   useEffect(() => {
      if (id) fetchAssignment(id);
   }, [id]);

   const refetch = useCallback(() => {
      if (id) fetchAssignment(id);
   }, [id]);

   return {
      assignment: activeAssignment,
      isLoading,
      error,
      refetch,
   };
};
