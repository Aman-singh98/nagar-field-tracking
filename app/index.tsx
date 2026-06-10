// app/index.tsx
import { Redirect } from 'expo-router';
import useAuthStore from '../store/authStore';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function Index() {
   const { isAuthenticated, isLoading } = useAuthStore();
 
   if (isLoading) {
      return <LoadingSpinner message="Please wait…" />;
   }
 
   if (!isAuthenticated) return <Redirect href="/login" />;
   return <Redirect href="/assignments" />;
}
