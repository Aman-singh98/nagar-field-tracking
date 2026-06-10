// app/history.tsx
// F022 — Attendance history tab
// Lives at app/history.tsx (same level as profile.tsx, livemap.tsx)

import React, { useState, useCallback, useEffect } from 'react';
import {
   View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl, StatusBar, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useHistoryData } from '../hooks/useHistoryData';
import { HistorySession } from '../types/map.types';
import LoadingSpinner from '../components/common/LoadingSpinner';

// ─── Status colors matching your existing palette ────────────────────────────
const STATUS_COLOR: Record<string, string> = {
   visited: '#16a34a',
   pending: '#D97706',
   skipped: '#DC2626',
   missed: '#DC2626',
};

// ─── Session card ─────────────────────────────────────────────────────────────
const SessionCard: React.FC<{
   session: HistorySession;
   isExpanded: boolean;
   isHighlighted: boolean;
   onToggle: (id: string) => void;
}> = React.memo(({ session, isExpanded, isHighlighted, onToggle }) => {
   const pct = session.centersTotal > 0
      ? Math.round((session.centersVisited / session.centersTotal) * 100)
      : 0;
   const pctColor = pct === 100 ? '#16a34a' : pct >= 60 ? '#D97706' : '#DC2626';
   const dateObj = new Date(session.date);

   return (
      <View style={[S.card, isHighlighted && S.cardHighlighted]}>
         {/* Header row */}
         <TouchableOpacity style={S.cardHeader} onPress={() => onToggle(session.id)} activeOpacity={0.7}>
            {/* Date block */}
            <View style={S.dateBlock}>
               <Text style={S.dateDay}>{dateObj.getDate().toString().padStart(2, '0')}</Text>
               <Text style={S.dateMon}>{dateObj.toLocaleString('en-IN', { month: 'short' })}</Text>
            </View>

            {/* Info */}
            <View style={S.cardInfo}>
               <Text style={S.cardDateFull}>
                  {dateObj.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
               </Text>
               <View style={S.metaRow}>
                  <Text style={S.metaChip}>⏱ {session.hoursWorked.toFixed(1)}h</Text>
                  <Text style={S.metaChip}>📍 {session.distanceKm.toFixed(1)} km</Text>
                  <Text style={[S.metaChip, { color: pctColor }]}>
                     ✓ {session.centersVisited}/{session.centersTotal}
                  </Text>
               </View>
            </View>

            {/* Right */}
            <View style={S.cardRight}>
               <Text style={[S.pct, { color: pctColor }]}>{pct}%</Text>
               <Text style={S.chevron}>{isExpanded ? '▲' : '▼'}</Text>
            </View>
         </TouchableOpacity>

         {/* Expanded breakdown */}
         {isExpanded && (
            <View style={S.breakdown}>
               <View style={S.divider} />
               {session.centers.map((c, idx) => {
                  const dotColor = STATUS_COLOR[c.visitStatus.toLowerCase()] ?? '#94A3B8';
                  return (
                     <View key={c.id} style={S.centerRow}>
                        <View style={[S.centerDot, { backgroundColor: dotColor }]} />
                        <View style={S.centerInfo}>
                           <Text style={S.centerName}>{idx + 1}. {c.name}</Text>
                           {c.address ? <Text style={S.centerAddr} numberOfLines={1}>{c.address}</Text> : null}
                        </View>
                        <View style={S.centerStatus}>
                           {c.visitStatus.toLowerCase() === 'visited' ? (
                              <>
                                 <Text style={S.visitedTick}>✓</Text>
                                 {c.visitedAt && (
                                    <Text style={S.visitedTime}>
                                       {new Date(c.visitedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                    </Text>
                                 )}
                              </>
                           ) : (
                              <Text style={[S.statusLabel, { color: dotColor }]}>{c.visitStatus}</Text>
                           )}
                        </View>
                     </View>
                  );
               })}
            </View>
         )}
      </View>
   );
});

// ─── Screen ───────────────────────────────────────────────────────────────────
const HistoryScreen: React.FC = () => {
   const { sessionId } = useLocalSearchParams<{ sessionId?: string }>();
   const { sessions, isLoading, error, refetch } = useHistoryData();
   const [expandedId, setExpandedId] = useState<string | null>(sessionId ?? null);

   // Auto-scroll to highlighted session on mount
   const listRef = React.useRef<FlatList>(null);
   useEffect(() => {
      if (!sessionId || sessions.length === 0) return;
      const idx = sessions.findIndex(s => s.id === sessionId);
      if (idx > 0) setTimeout(() => listRef.current?.scrollToIndex({ index: idx, animated: true }), 400);
   }, [sessionId, sessions]);

   const handleToggle = useCallback((id: string) => {
      setExpandedId(prev => prev === id ? null : id);
   }, []);

   const renderItem = useCallback(({ item }: { item: HistorySession }) => (
      <SessionCard
         session={item}
         isExpanded={expandedId === item.id}
         isHighlighted={sessionId === item.id}
         onToggle={handleToggle}
      />
   ), [expandedId, sessionId, handleToggle]);

   // ── Loading state ──────────────────────────────────────────────────────────
   if (isLoading && sessions.length === 0) {
      return <LoadingSpinner message="Loading history…" />;
   }

   if (error) {
      return (
         <SafeAreaView style={S.center} edges={['top']}>
            <Text style={S.emptyIcon}>☁️</Text>
            <Text style={S.emptyTitle}>Could not load history</Text>
            <Text style={S.emptySub}>{error}</Text>
            <TouchableOpacity style={S.retryBtn} onPress={refetch}>
               <Text style={S.retryText}>Try again</Text>
            </TouchableOpacity>
         </SafeAreaView>
      );
   }

   return (
      <SafeAreaView style={S.root} edges={['top']}>
         <StatusBar barStyle="dark-content" backgroundColor="#F5F1EB" />

         {/* Header */}
         <View style={S.header}>
            <View style={S.headerBrand}>
               <View style={S.logoRing}>
                  <Image
                     source={require('../assets/icon-1024.png')}
                     style={S.logoImage}
                     resizeMode="contain"
                  />
               </View>
               <View>
                  <Text style={S.brandName}>CoCoTrack</Text>
                  <Text style={S.brandTagline}>Field Management System</Text>
               </View>
            </View>
            <Text style={S.headerTitle}>History</Text>
            <Text style={S.headerSub}>Last 30 days</Text>
         </View>

         <FlatList
            ref={listRef}
            data={sessions}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            contentContainerStyle={sessions.length === 0 ? S.emptyOuter : S.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
               <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor="#4F46E5" colors={['#4F46E5']} />
            }
            onScrollToIndexFailed={() => { }} // suppress warning for edge case
            ListEmptyComponent={
               <View style={S.center}>
                  <Text style={S.emptyIcon}>🗓️</Text>
                  <Text style={S.emptyTitle}>No history yet</Text>
                  <Text style={S.emptySub}>Completed sessions will appear here.</Text>
               </View>
            }
            removeClippedSubviews
            maxToRenderPerBatch={8}
            windowSize={5}
         />
      </SafeAreaView>
   );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
   root: { flex: 1, backgroundColor: '#F5F1EB' },
   center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 32, backgroundColor: '#F5F1EB' },

   header: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 12, backgroundColor: '#F5F1EB' },
   headerBrand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 10,
   },
   logoRing: {
      width: 40,
      height: 40,
      borderRadius: 11,
      backgroundColor: 'rgba(79,70,229,0.06)',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 3,
   },
   logoImage: { width: 30, height: 30, borderRadius: 8 },
   brandName: { fontSize: 15, fontWeight: '800', color: '#1E1B4B', letterSpacing: -0.3 },
   brandTagline: { fontSize: 11, color: '#6366F1', fontWeight: '500' },
   headerTitle: { fontSize: 26, fontWeight: '800', color: '#0F172A', letterSpacing: -0.5 },
   headerSub: { fontSize: 12, color: '#64748B', marginTop: 2 },

   listContent: { padding: 14, paddingBottom: 40, gap: 10 },
   emptyOuter: { flex: 1 },

   loadingText: { fontSize: 14, color: '#64748B', marginTop: 8 },
   emptyIcon: { fontSize: 52 },
   emptyTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', textAlign: 'center' },
   emptySub: { fontSize: 13, color: '#94A3B8', textAlign: 'center', lineHeight: 20 },
   retryBtn: { marginTop: 8, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: '#EEF2FF', borderRadius: 10 },
   retryText: { color: '#4F46E5', fontWeight: '600', fontSize: 14 },

   // Session card
   card: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', marginBottom: 0, borderWidth: 1, borderColor: '#E8E3DA' },
   cardHighlighted: { borderColor: '#A5B4FC', backgroundColor: '#EEF2FF' },
   cardHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },

   dateBlock: { width: 42, alignItems: 'center', backgroundColor: '#F1F5F9', borderRadius: 10, paddingVertical: 6 },
   dateDay: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
   dateMon: { fontSize: 10, fontWeight: '600', color: '#64748B', textTransform: 'uppercase' },

   cardInfo: { flex: 1, gap: 4 },
   cardDateFull: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
   metaRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
   metaChip: { fontSize: 12, fontWeight: '500', color: '#64748B' },

   cardRight: { alignItems: 'center', gap: 2 },
   pct: { fontSize: 13, fontWeight: '800' },
   chevron: { fontSize: 10, color: '#94A3B8' },

   // Breakdown
   breakdown: { paddingHorizontal: 14, paddingBottom: 12 },
   divider: { height: 1, backgroundColor: '#E8E3DA', marginBottom: 10 },
   centerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
   centerDot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
   centerInfo: { flex: 1 },
   centerName: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
   centerAddr: { fontSize: 12, color: '#94A3B8', marginTop: 1 },
   centerStatus: { flexDirection: 'row', alignItems: 'center', gap: 4 },
   visitedTick: { fontSize: 14, color: '#16a34a', fontWeight: '700' },
   visitedTime: { fontSize: 12, color: '#16a34a', fontWeight: '500' },
   statusLabel: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
});

export default HistoryScreen;
