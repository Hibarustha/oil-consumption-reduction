'use client';

import { usePolicyMakerAuth } from '@/context/PolicyMakerAuthContext';
import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import PolicyDashboard from '@/components/policy/Dashboard';

export default function PolicyDashboardPage() {
  const { isAuthenticated, loading } = usePolicyMakerAuth();
  const router = useRouter();

  const INDIAN_STATES = [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
  ];

  const handleStateSelect = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const slug = e.target.value;
      if (!slug) return;
      // redirect to dynamic state page under /policy/state/[state]
      router.push(`/policy/state/${slug}`);
    },
    [router]
  );

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/policy/login');
    }
  }, [isAuthenticated, loading, router]);

  if (loading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    // Page wrapper — adds a top-right state selector that redirects
    <div className="relative min-h-screen">
      <div className="flex justify-end p-4">
        <label htmlFor="state-select" className="sr-only">
          Select state
        </label>
        <select
          id="state-select"
          onChange={handleStateSelect}
          defaultValue=""
          className="border rounded px-3 py-2 bg-white"
          aria-label="Select Indian state"
        >
          <option value="">Select state</option>
          {INDIAN_STATES.map((s) => {
            const slug = s.toLowerCase().replace(/\s+/g, '-');
            return (
              <option key={slug} value={slug}>
                {s}
              </option>
            );
          })}
        </select>
      </div>

      <PolicyDashboard />
    </div>
  );
}
