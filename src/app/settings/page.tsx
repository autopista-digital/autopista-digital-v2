'use client';

import { useEffect } from 'react';
import { redirect } from 'next/navigation';

export default function SettingsRedirectPage() {
  useEffect(() => {
    redirect('/dashboard/settings');
  }, []);

  return null;
}
