// hooks/useHistoryData.ts
// Fetches employee attendance history from GET /reports/employee-history

import { useState, useEffect, useCallback } from 'react';
import client from '../api/client';
import useAuthStore from '../store/authStore';
import { HistorySession, HistoryCenter } from '../types/map.types';

// ─── Normalise raw API → HistorySession ───────────────────────────────────────
const normaliseCenter = (raw: any): HistoryCenter => ({
   id: String(raw._id ?? raw.id ?? ''),
   name: raw.name ?? '',
   address: raw.address ?? '',
   visitStatus: raw.visitStatus ?? 'pending',
   visitedAt: raw.visitedAt ?? null,
});

const normaliseSession = (raw: any): HistorySession => ({
   id: String(raw._id ?? raw.id ?? ''),
   date: (raw.date ?? '').split('T')[0],
   hoursWorked: raw.hoursWorked ?? raw.totalHours ?? 0,
   distanceKm: raw.distanceKm ?? raw.totalDistanceKm ?? 0,
   centersVisited: raw.centersVisited ?? 0,
   centersTotal: raw.centersTotal ?? 0,
   centers: Array.isArray(raw.centers) ? raw.centers.map(normaliseCenter) : [],
});

// ─── Hook ─────────────────────────────────────────────────────────────────────
export const useHistoryData = () => {
   const employeeId = useAuthStore(s => s.user?._id ?? '');
   const [sessions, setSessions] = useState<HistorySession[]>([]);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);

   const fetch = useCallback(async () => {
      if (!employeeId) return;
      setIsLoading(true);
      setError(null);
      try {
         console.log("Base URL=>>>>", client.defaults.baseURL);
         console.log("Full URL=>>>>", `/reports/employee-history?employeeId=${employeeId}&lastDays=30`);
         const res = await client.get('/reports/employee-history', {
            params: { employeeId, lastDays: 30 },
         });
         const raw = res.data?.sessions ?? res.data?.data ?? res.data ?? [];
         console.log("res in history=>>>>", res.data)
         setSessions(Array.isArray(raw) ? raw.map(normaliseSession) : []);
      } catch (err: any) {
         console.error('[useHistoryData] API error:', JSON.stringify(err, null, 2));
         setError(err?.response?.data?.message ?? err?.message ?? 'Failed to load history');
      } finally {
         setIsLoading(false);
      }
   }, [employeeId]);

   useEffect(() => { fetch(); }, [fetch]);

   return { sessions, isLoading, error, refetch: fetch };
};
