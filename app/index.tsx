// app/index.tsx
import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import useAuthStore from '../store/authStore';

export default function Index() {
   const { isAuthenticated, isLoading } = useAuthStore();

   if (isLoading) {
      return (
         <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F4F6' }}>
            <ActivityIndicator size="large" color="#2563EB" />
         </View>
      );
   }

   if (!isAuthenticated) return <Redirect href="/login" />;
   return <Redirect href="/assignments" />;
}
