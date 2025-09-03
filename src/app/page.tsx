
"use client"

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Loading from './loading';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('user_token');
    if (token) {
      router.replace('/dashboard');
    } else {
      router.replace('/login');
    }
  }, [router]);

  return <Loading />;
}
