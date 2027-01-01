"use client";

import { growthEvent } from '../../../src/utils/growth';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../src/context/AuthContext';
import { LoadingState } from '../../../src/components/LoadingState';
import { getAuthErrorRedirect, LOGIN_CALLBACK_FAILURE } from '../../../src/lib/authRedirect';

export default function AuthCallbackPage() {
  const router = useRouter();
  const recorded = useRef(false);
  const { currentUser, needsOnboarding, isLoading } = useAuth();

  useEffect(() => {
    const url = new URL(window.location.href);
    const errorRedirect = getAuthErrorRedirect(url);
    if (errorRedirect) {
      router.replace(errorRedirect);
      return;
    }

    const state = url.searchParams.get('state') || new URLSearchParams(url.hash.slice(1)).get('state');
    if (state) {
      let storedState: string | null;
      try {
        storedState = sessionStorage.getItem('oauth_state');
      } catch {
        router.replace(LOGIN_CALLBACK_FAILURE);
        return;
      }
      if (storedState && state !== storedState) {
        router.replace(LOGIN_CALLBACK_FAILURE);
        return;
      }
    }

    if (!isLoading) {
      if (currentUser) {
        const target = needsOnboarding ? '/onboarding' : '/home';
        if (!recorded.current) {
          recorded.current = true;
          growthEvent('login');
        }
        router.replace(target);
      } else {
        router.replace(LOGIN_CALLBACK_FAILURE);
      }
    }
  }, [currentUser, needsOnboarding, isLoading, router]);

  return <LoadingState message="Signing you in..." className="bg-[#05000a] fixed inset-0 z-[999]" />;
}
