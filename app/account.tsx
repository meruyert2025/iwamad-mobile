import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { signOutUser } from '../src/lib/auth';
import { decodeTokenPayload } from '../src/lib/jwt';

export default function AccountScreen() {
  const { user, status } = useAuth();
  const [expiresInMin, setExpiresInMin] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    if (!user) {
      setExpiresInMin(null);
      return;
    }

    user.getIdToken().then((token) => {
      if (!active) {
        return;
      }
      const payload = decodeTokenPayload(token);
      setExpiresInMin(Math.round((payload.exp * 1000 - Date.now()) / 60000));
    });

    return () => {
      active = false;
    };
  }, [user]);

  if (status === 'loading') {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.statusText}>Checking sign-in</Text>
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.emailText}>Signed in as {user.email}</Text>
        {expiresInMin !== null && (
          <Text style={styles.tokenText}>Token expires in {expiresInMin} min</Text>
        )}
        <Pressable style={styles.signOutButton} onPress={() => signOutUser()}>
          <Text style={styles.signOutButtonText}>Sign out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 24,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  statusText: {
    fontSize: 16,
    color: '#64748b',
  },
  card: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 12,
  },
  emailText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
  },
  tokenText: {
    fontSize: 15,
    color: '#475569',
  },
  signOutButton: {
    minHeight: 44,
    backgroundColor: '#ef4444',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 8,
  },
  signOutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
