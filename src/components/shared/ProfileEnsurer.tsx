'use client';

import { useEffect } from 'react';

export default function ProfileEnsurer() {
  useEffect(() => {
    fetch('/api/user/ensure-profile', { method: 'POST' }).catch(() => {});
  }, []);

  return null;
}
