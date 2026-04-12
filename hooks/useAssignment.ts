import { useState, useEffect, useCallback } from 'react';
import { getAssignment } from '../api/assignments';
import { Assignment } from '../types/assignment';

interface UseAssignmentResult {
   assignment: Assignment | null;
   isLoading: boolean;
   error: string | null;
   refetch: () => void;
}

/**
 * Fetches a single assignment by ID including all route centers and visit statuses.
 */
export const useAssignment = (id: string): UseAssignmentResult => {
   const [assignment, setAssignment] = useState<Assignment | null>(null);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);

   const fetch = useCallback(async () => {
      if (!id) return;
      setIsLoading(true);
      setError(null);
      try {
         const data = await getAssignment(id);
         setAssignment(data);
      } catch (err: unknown) {
         const message =
            err instanceof Error ? err.message : 'Failed to fetch assignment';
         setError(message);
      } finally {
         setIsLoading(false);
      }
   }, [id]);

   useEffect(() => {
      fetch();
   }, [fetch]);

   return { assignment, isLoading, error, refetch: fetch };
};
