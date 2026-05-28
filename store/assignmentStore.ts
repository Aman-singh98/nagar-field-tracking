// store/assignmentStore.ts
// Manages active assignment state for the employee mobile app.
// Follows the same pattern as authStore.ts and mapStore.ts in this project.

import { create } from 'zustand';
import { Assignment } from '../types/assignment';
import { SessionSummary } from '../types/map.types';
import { getAssignment, getAssignments } from '../api/assignments';

// ─── State shape ──────────────────────────────────────────────────────────────

interface AssignmentStore {
   // List view (AssignmentListScreen)
   assignments: Assignment[];
   isLoading: boolean;
   error: string | null;

   // Detail view (AssignmentDetailScreen)
   activeAssignment: Assignment | null;
   isLoadingDetail: boolean;
   detailError: string | null;

   // F019 — Session summary shown after End Duty
   sessionSummary: SessionSummary | null;

   // ── Actions ───────────────────────────────────────────────────────────────

   // Fetch assignment list for a given date
   fetchAssignments: (date?: string) => Promise<void>;

   // Fetch single assignment by ID
   fetchAssignment: (id: string) => Promise<void>;

   // Set active assignment directly (used by useAssignment hook)
   setActiveAssignment: (assignment: Assignment | null) => void;

   // Clear active assignment (called after End Duty)
   clearActiveAssignment: () => void;

   // F017 — Real-time socket update: mutate a single center's visit status
   // without re-fetching the whole assignment from the API.
   updateCenterVisitStatus: (
      centerId: string,
      status: string,
      visitedAt: string | null,
   ) => void;

   // F019 — Store / clear session summary
   setSessionSummary: (summary: SessionSummary | null) => void;

   // Clear errors
   clearError: () => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAssignmentStore = create<AssignmentStore>((set, get) => ({

   // ── Initial state ─────────────────────────────────────────────────────────
   assignments: [],
   isLoading: false,
   error: null,

   activeAssignment: null,
   isLoadingDetail: false,
   detailError: null,

   sessionSummary: null,

   // ── fetchAssignments ──────────────────────────────────────────────────────
   fetchAssignments: async (date?: string) => {
      set({ isLoading: true, error: null });
      try {
         const data = await getAssignments(date);
         set({ assignments: data, isLoading: false });
      } catch (err: any) {
         set({
            error: err?.response?.data?.message ?? err?.message ?? 'Failed to load assignments',
            isLoading: false,
         });
      }
   },

   // ── fetchAssignment ───────────────────────────────────────────────────────
   fetchAssignment: async (id: string) => {
      set({ isLoadingDetail: true, detailError: null });
      try {
         const data = await getAssignment(id);
         set({ activeAssignment: data, isLoadingDetail: false });
      } catch (err: any) {
         set({
            detailError: err?.response?.data?.message ?? err?.message ?? 'Failed to load assignment',
            isLoadingDetail: false,
         });
      }
   },

   // ── setActiveAssignment ───────────────────────────────────────────────────
   setActiveAssignment: (assignment) => set({ activeAssignment: assignment }),

   // ── clearActiveAssignment ─────────────────────────────────────────────────
   clearActiveAssignment: () => set({ activeAssignment: null }),

   // ── updateCenterVisitStatus (F017) ────────────────────────────────────────
   // Called by useVisitSocket when a 'visit:updated' socket event fires.
   // Mutates the center in activeAssignment directly — no API call needed.
   updateCenterVisitStatus: (centerId, status, visitedAt) => {
      set((state: any) => {
         const a = state.activeAssignment;
         if (!a) return state;

         const updatedCenters = a.routeCenters.map((c: any) =>
            c.id === centerId
               ? { ...c, visitStatus: status, visitedAt }
               : c,
         );

         // Recompute assignment-level status
         // const allVisited = updatedCenters.every(c =>
         //    c.visitStatus === 'Visited' || c.visitStatus === 'visited',
         // );
         // const anyVisited = updatedCenters.some(c =>
         //    c.visitStatus === 'Visited' || c.visitStatus === 'visited',
         // );

         return {
            activeAssignment: {
               ...a,
               routeCenters: updatedCenters,
               // status: allVisited ? 'Completed' : anyVisited ? 'Active' : a.status,
            },
         };
      });
   },

   // ── setSessionSummary (F019) ──────────────────────────────────────────────
   setSessionSummary: (summary) => set({ sessionSummary: summary }),

   // ── clearError ────────────────────────────────────────────────────────────
   clearError: () => set({ error: null, detailError: null }),
}));
