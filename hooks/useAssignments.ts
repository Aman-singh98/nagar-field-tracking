// hooks/useAssignments.ts
// Wraps assignmentStore.fetchAssignments for the AssignmentListScreen.
// Matches the same hook interface already used in the project.

import { useEffect, useCallback } from 'react';
import { useAssignmentStore } from '../store/assignmentStore';
import { Assignment } from '../types/assignment';

interface UseAssignmentsResult {
   assignments: Assignment[];
   isLoading: boolean;
   error: string | null;
   refetch: () => void;
}

export const useAssignments = (date?: string): UseAssignmentsResult => {
   const assignments = useAssignmentStore(s => s.assignments);
   const isLoading = useAssignmentStore(s => s.isLoading);
   const error = useAssignmentStore(s => s.error);
   const fetchAssignments = useAssignmentStore(s => s.fetchAssignments);

   useEffect(() => {
      fetchAssignments(date);
   }, [date]);

   const refetch = useCallback(() => {
      fetchAssignments(date);
   }, [date]);

   return { assignments, isLoading, error, refetch };
};
