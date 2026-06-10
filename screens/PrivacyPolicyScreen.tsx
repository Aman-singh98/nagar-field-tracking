// screens/PrivacyPolicyScreen.tsx
// Accessible from both the consent screen (before login) and app settings.

import React from 'react';
import {
   View,
   Text,
   ScrollView,
   TouchableOpacity,
   StyleSheet,
   Platform,
   StatusBar,
} from 'react-native';
import { router } from 'expo-router';

const SECTIONS = [
   {
      title: '1. Information We Collect',
      body: `We collect the following data when you use the CoCoTrack Field Management app:\n\n• GPS location coordinates (foreground only, while the app is open)\n• Assignment and route completion records\n• Visit timestamps at route stops\n• Device information for crash reporting`,
   },
   {
      title: '2. How We Use Your Data',
      body: `Your data is used exclusively to:\n\n• Enable your employer to verify field visit completion\n• Generate daily activity and productivity reports\n• Display your location to your manager on the Live Map\n\nWe do NOT use your data for advertising, profiling, or sale to third parties.`,
   },
   {
      title: '3. Data Storage & Security',
      body: `• All data in transit is encrypted using HTTPS/TLS 1.2+\n• Authentication tokens are stored in the device's secure enclave (iOS Keychain / Android Keystore)\n• Data is stored on servers within your organisation's cloud environment\n• We retain data for a maximum of 365 days unless your employer requests earlier deletion`,
   },
   {
      title: '4. Your Rights',
      body: `You have the right to:\n\n• Access a copy of your personal data\n• Request correction of inaccurate records\n• Request deletion of your data (subject to employer retention policy)\n• Withdraw consent — this will disable location tracking features\n\nTo exercise these rights, contact your HR department or email privacy@cocotrack.dev`,
   },
   {
      title: '5. Location Permission',
      body: `CoCoTrack requests foreground location permission only. We do NOT request background location. Your location is only recorded when the app is actively open. You can revoke permission at any time in your device Settings.`,
   },
   {
      title: '6. Third-Party Services',
      body: `The app uses the following third-party services:\n\n• OpenStreetMap — map tiles (no personal data sent)\n• Expo / React Native — app framework\n• Your employer's cloud provider for data storage\n\nNo other third-party analytics or tracking SDKs are present.`,
   },
   {
      title: '7. Children',
      body: `This app is intended for use by employees aged 18 and above. We do not knowingly collect data from minors.`,
   },
   {
      title: '8. Changes to This Policy',
      body: `When we update this policy, the app will show the consent screen again before you can continue. The version and date of your consent are recorded.`,
   },
   {
      title: '9. Contact',
      body: `Questions about this policy?\nEmail: privacy@cocotrack.dev\nCoCoTrack Technologies, India`,
   },
];

const PrivacyPolicyScreen: React.FC = () => {
   return (
      <View style={styles.root}>
         <StatusBar barStyle="dark-content" backgroundColor="#fff" />

         {/* Header */}
         <View style={styles.header}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
               <Text style={styles.backChevron}>‹</Text>
               <Text style={styles.backLabel}>Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Privacy Policy</Text>
            <View style={{ width: 64 }} />
         </View>

         <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
         >
            <View style={styles.topBanner}>
               <Text style={styles.topIcon}>🔒</Text>
               <View>
                  <Text style={styles.topTitle}>Your privacy matters</Text>
                  <Text style={styles.topSub}>Last updated: April 2026 · v1.0</Text>
               </View>
            </View>

            {SECTIONS.map((s, i) => (
               <View key={i} style={styles.section}>
                  <Text style={styles.sectionTitle}>{s.title}</Text>
                  <Text style={styles.sectionBody}>{s.body}</Text>
               </View>
            ))}

            <View style={styles.footer}>
               <Text style={styles.footerText}>© 2026 CoCoTrack Technologies. All rights reserved.</Text>
            </View>
         </ScrollView>
      </View>
   );
};

const styles = StyleSheet.create({
   root: { flex: 1, backgroundColor: '#F8FAFC' },

   header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingVertical: 12,
      paddingTop: Platform.OS === 'ios' ? 52 : 12,
      backgroundColor: '#fff',
      borderBottomWidth: 1,
      borderBottomColor: '#EEF0F6',
   },
   backBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      backgroundColor: '#EEF2FF',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 20,
      width: 64,
   },
   backChevron: { fontSize: 18, color: '#4F46E5', fontWeight: '700', lineHeight: 20, marginTop: -1 },
   backLabel: { fontSize: 13, color: '#4F46E5', fontWeight: '600' },
   headerTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: '#0F172A', textAlign: 'center' },

   scroll: { flex: 1 },
   content: { padding: 20, paddingBottom: 48 },

   topBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      backgroundColor: '#EEF2FF',
      borderRadius: 14,
      padding: 16,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: '#C7D2FE',
   },
   topIcon: { fontSize: 32 },
   topTitle: { fontSize: 15, fontWeight: '700', color: '#1E1B4B' },
   topSub: { fontSize: 12, color: '#6366F1', marginTop: 2 },

   section: {
      backgroundColor: '#fff',
      borderRadius: 14,
      padding: 16,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: '#F1F5F9',
   },
   sectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: '#0F172A',
      marginBottom: 8,
   },
   sectionBody: {
      fontSize: 13,
      color: '#475569',
      lineHeight: 21,
   },

   footer: { paddingTop: 12, alignItems: 'center' },
   footerText: { fontSize: 12, color: '#94a3b8' },
});

export default PrivacyPolicyScreen;
