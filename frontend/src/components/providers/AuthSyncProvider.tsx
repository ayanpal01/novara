'use client';

import { useAuth, useUser } from '@/contexts/AuthContext';
import { useEffect, useRef } from 'react';
import api from '@/lib/axios';

export default function AuthSyncProvider({ children }: { children: React.ReactNode }) {
  const { getToken, refreshDbUser } = useAuth();
  const { user, isLoaded, isSignedIn } = useUser();
  const lastSyncedUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn || !user) {
      lastSyncedUidRef.current = null;
      return;
    }

    if (lastSyncedUidRef.current === user.id) return;
    lastSyncedUidRef.current = user.id;

    const syncUser = async () => {
      try {
        const token = await getToken();
        if (!token) return;
        await api.post(
          '/auth/sync',
          {
            name: user.fullName || '',
            avatar: user.imageUrl || '',
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        await refreshDbUser();
      } catch (error) {
        lastSyncedUidRef.current = null;
        console.error('Failed to sync user with backend:', error);
      }
    };

    syncUser();
  }, [isLoaded, isSignedIn, user, getToken, refreshDbUser]);

  return <>{children}</>;
}
