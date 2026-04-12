import { useState, useEffect, useCallback } from 'react';
import { getAssignments } from '../api/assignments';
import { Assignment } from '../types/assignment';

interface UseAssignmentsResult {
   assignments: Assignment[];
   isLoading: boolean;
   error: string | null;
   refetch: () => void;
}

/**
 * Fetches the assignment list for a given date.
 * Re-fetches automatically when the date changes.
 */
export const useAssignments = (date?: string): UseAssignmentsResult => {
   const [assignments, setAssignments] = useState<Assignment[]>([]);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);

   const fetch = useCallback(async () => {
      setIsLoading(true);
      setError(null);
      try {
         const data = await getAssignments(date);
         setAssignments(data);
      } catch (err: unknown) {
         const message =
            err instanceof Error ? err.message : 'Failed to fetch assignments';
         setError(message);
      } finally {
         setIsLoading(false);
      }
   }, [date]);

   useEffect(() => {
      fetch();
   }, [fetch]);

   return { assignments, isLoading, error, refetch: fetch };
};
