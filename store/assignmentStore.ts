// store/assignmentStore.ts
// Manages active assignment state for the employee mobile app.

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
	fetchAssignments: (date?: string) => Promise<void>;
	fetchAssignment: (id: string) => Promise<void>;
	setActiveAssignment: (assignment: Assignment | null) => void;
	clearActiveAssignment: () => void;
	updateCenterVisitStatus: (
		centerId: string,
		status: string,
		visitedAt: string | null,
	) => void;
	setSessionSummary: (summary: SessionSummary | null) => void;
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
	// Sets activeAssignment on success — useEndDuty reads from activeAssignment,
	// so no extra setActiveAssignment call is needed in the screen.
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
	// Backend VISIT_STATUS: 'pending' | 'visited' | 'skipped'
	// Backend ASSIGNMENT_STATUS: 'pending' | 'in_progress' | 'completed' | 'skipped'
	updateCenterVisitStatus: (centerId, status, visitedAt) => {
		set(state => {
			const a = state.activeAssignment;
			if (!a) return state;

			const updatedCenters = a.routeCenters.map(c =>
				c.id === centerId
					? { ...c, visitStatus: status, visitedAt }
					: c,
			);

			// Recompute assignment-level status using correct backend casing
			const allVisited = updatedCenters.every(c => c.visitStatus === 'visited');
			const allResolved = updatedCenters.every(
				c => c.visitStatus === 'visited' || c.visitStatus === 'skipped',
			);
			const anyVisited = updatedCenters.some(c => c.visitStatus === 'visited');

			let newStatus = a.status;
			if (allResolved) {
				newStatus = 'completed';
			} else if (anyVisited) {
				newStatus = 'in_progress';
			}

			const updatedAssignment: Assignment = {
				...a,
				routeCenters: updatedCenters,
				status: newStatus,
			};

			const updatedAssignments = state.assignments.map(item =>
				item.id === a.id ? updatedAssignment : item,
			);

			return {
				activeAssignment: updatedAssignment,
				assignments: updatedAssignments,
			};
		});
	},

	// ── setSessionSummary (F019) ──────────────────────────────────────────────
	setSessionSummary: (summary) => set({ sessionSummary: summary }),

	// ── clearError ────────────────────────────────────────────────────────────
	clearError: () => set({ error: null, detailError: null }),
}));
