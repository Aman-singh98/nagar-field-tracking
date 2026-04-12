import { create } from 'zustand';
import { format } from 'date-fns';

interface FilterState {
   selectedDate: string; // YYYY-MM-DD
   setSelectedDate: (date: string) => void;
   resetToToday: () => void;
}

/**
 * Holds the currently selected date for the assignment list filter.
 * Defaults to today.
 */
export const useFilterStore = create<FilterState>((set) => ({
   selectedDate: format(new Date(), 'yyyy-MM-dd'),

   setSelectedDate: (date) => set({ selectedDate: date }),

   resetToToday: () => set({ selectedDate: format(new Date(), 'yyyy-MM-dd') }),
}));
