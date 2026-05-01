import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuthContext } from '../hooks/use-auth-context';

export default function Index() {
  const { isLoading, isLoggedIn, profile } = useAuthContext();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FBFAF5' }}>
        <ActivityIndicator size="large" color="#c0502b" />
      </View>
    );
  }

  if (!isLoggedIn) return <Redirect href="/welcome" />;

  // Require profile setup before entering the app
  const hasProfile = profile?.name?.trim();
  if (!hasProfile) return <Redirect href="/setup" />;

  return <Redirect href="/(tabs)" />;
}
