'use client';

import { Shell } from '@/components/ui/shell';
import { GlobeIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

// Mock data for development environment to simulate API response
const mockMetadata = {
  ip: '127.0.0.1',
  city: 'Development City',
  country: 'Devland',
  browser: 'Dev Browser',
  os: 'Dev OS',
  device: 'Dev Device',
};

// Move InfoItem outside
function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <h2 className="font-semibold text-sm capitalize">{label}</h2>
      <p className="text-gray-400">{value}</p>
    </div>
  );
}

export function Metadata() {
  // State to store metadata with initial loading values
  const [metadata, setMetadata] = useState({
    ip: 'Loading...',
    city: 'Loading...',
    country: 'Loading...',
    browser: 'Loading...',
    os: 'Loading...',
    device: 'Loading...',
  });

  // State to track if an error occurred during fetch
  const [error, setError] = useState(false);

  // consider using SWR here
  useEffect(() => {
    async function fetchMetadata() {
      try {
        const response = await fetch('/api/metadata');
        if (!response.ok) {
          throw new Error('Failed to fetch metadata');
        }
        const data = await response.json();
        setMetadata(data);
      } catch (_error) {
        console.error('Error fetching metadata, using fallback:', _error);
        setMetadata(mockMetadata);
        setError(true);
      }
    }

    fetchMetadata();
  }, []); // Empty dependency array ensures this effect runs only once on mount

  // Memoized metadata items to prevent unnecessary re-renders
  const metadataItems = useMemo(() => {
    return Object.entries(metadata).map(([key, value]) => {
      // Convert non-string values to strings for display
      const displayValue =
        typeof value === 'object' ? JSON.stringify(value) : value;
      return <InfoItem key={key} label={key} value={displayValue} />;
    });
  }, [metadata]); // Recalculate only when metadata state changes

  return (
    <Shell
      header={{
        icon: <GlobeIcon className="size-3.5" />,
        title: 'Metadata',
      }}
    >
      <div className="h-fit w-full p-4 sm:p-8">
        <div
          className="flexflex-col mx-auto w-full justify-center space-y-6 "
          style={{ scale: 0.9 }}
        >
          <div className="grid grid-cols-2 gap-4">{metadataItems}</div>
          {error && (
            <p className="text-sm text-yellow-500">
              Note: Displaying fallback data due to fetch error.
            </p>
          )}
        </div>
      </div>
    </Shell>
  );
}
