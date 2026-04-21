import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuthContext } from '../hooks/use-auth-context';

export default function Index() {
  const { isLoading, isLoggedIn } = useAuthContext();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FBFAF5' }}>
        <ActivityIndicator size="large" color="#c0502b" />
      </View>
    );
  }

  return <Redirect href={isLoggedIn ? '/(tabs)' : '/welcome'} />;
}
