import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { supabase } from '../lib/supabase';
import { expo } from '../app.json';

WebBrowser.maybeCompleteAuthSession();

function extractParamsFromUrl(url: string) {
  const parsed = new URL(url);
  const hash = new URLSearchParams(parsed.hash.substring(1));
  const query = parsed.searchParams;
  const get = (k: string) => hash.get(k) ?? query.get(k);
  return {
    access_token: get('access_token'),
    refresh_token: get('refresh_token'),
    code: get('code'),
  };
}

async function handleDeepLink(url: string) {
  const params = extractParamsFromUrl(url);

  if (params.code) {
    const { error } = await supabase.auth.exchangeCodeForSession(params.code);
    if (error) Alert.alert('Sign in failed', 'Could not complete sign-in.');
    return;
  }

  if (params.access_token && params.refresh_token) {
    const { error } = await supabase.auth.setSession({
      access_token: params.access_token,
      refresh_token: params.refresh_token,
    });
    if (error) Alert.alert('Sign in failed', 'Could not complete sign-in.');
  }
}

export default function Login() {
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    WebBrowser.warmUpAsync();

    const subscription = Linking.addEventListener('url', ({ url }) => {
      if (url.includes('google-auth')) {
        WebBrowser.dismissBrowser();
        handleDeepLink(url).finally(() => setIsSigningIn(false));
      }
    });

    return () => {
      WebBrowser.coolDownAsync();
      subscription.remove();
    };
  }, []);

  async function handleSignIn() {
    if (isSigningIn) return;
    setIsSigningIn(true);
    try {
      const res = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${expo.scheme}://google-auth`,
          queryParams: { prompt: 'consent' },
          skipBrowserRedirect: true,
        },
      });

      if (!res.data.url) {
        Alert.alert('Sign in failed', 'Could not start Google sign-in. Try again.');
        setIsSigningIn(false);
        return;
      }

      await WebBrowser.openAuthSessionAsync(
        res.data.url,
        `${expo.scheme}://google-auth`,
        { showInRecents: true }
      );
    } catch {
      setIsSigningIn(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.brand}>
        <View style={styles.brandDot} />
        <Text style={styles.brandText}>table</Text>
      </View>

      <View style={styles.center}>
        <Text style={styles.title}>
          {'Find your\n'}
          <Text style={styles.titleItalic}>lunch crew.</Text>
        </Text>
        <Text style={styles.sub}>
          Meet new people at UCLA — one hangout at a time.
        </Text>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.btn, isSigningIn && styles.btnDisabled]}
          onPress={handleSignIn}
          disabled={isSigningIn}
          activeOpacity={0.85}
        >
          {isSigningIn ? (
            <ActivityIndicator size="small" color="#FBFAF5" />
          ) : null}
          <Text style={styles.btnText}>
            {isSigningIn ? 'signing in...' : 'continue with Google'}
          </Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FBFAF5' },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  brandDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#c0502b' },
  brandText: { fontSize: 11, fontWeight: '500', color: '#2C2C2A', letterSpacing: 0.5 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  title: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 40,
    lineHeight: 46,
    color: '#1A1916',
    textAlign: 'center',
    letterSpacing: -0.8,
    marginBottom: 16,
  },
  titleItalic: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    color: '#c0502b',
  },
  sub: {
    fontSize: 16,
    lineHeight: 23,
    color: '#5F5E5A',
    textAlign: 'center',
    maxWidth: 260,
  },
  footer: { paddingHorizontal: 22, paddingBottom: 24, paddingTop: 12 },
  btn: {
    backgroundColor: '#2C2C2A',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: '#FBFAF5', fontSize: 17, fontWeight: '500' },
});
