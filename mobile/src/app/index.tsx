import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { storage } from '@/auth/storage';
import { Loading } from '@/components/ui';

export default function Index() {
  const { user, loading } = useAuth();
  const [onboarded, setOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    storage.get('onboarded').then((v) => setOnboarded(v === '1'));
  }, []);

  if (loading || onboarded === null) return <Loading />;
  if (!onboarded) return <Redirect href="/welcome" />;
  if (!user) return <Redirect href="/login" />;
  return <Redirect href={user.role === 'SELLER' ? '/boxes' : '/offers'} />;
}
