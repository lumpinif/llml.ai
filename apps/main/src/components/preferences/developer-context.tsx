'use client';

import * as React from 'react';

// Constants
const DEVELOPER_MODE_COOKIE_NAME = 'dev:mode:enabled';
const DEVELOPER_MODE_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

// Context interface
interface DeveloperContextType {
  isDeveloperMode: boolean;
  toggleDeveloperMode: () => void;
}

// Create context with default values
const DeveloperContext = React.createContext<DeveloperContextType>({
  isDeveloperMode: false,
  toggleDeveloperMode: () => {},
});

// Custom hook to use the developer context
export function useDeveloperMode(): DeveloperContextType {
  const context = React.useContext(DeveloperContext);
  if (!context) {
    throw new Error('useDeveloperMode must be used within a DeveloperProvider');
  }
  return context;
}

// Provider component
export function DeveloperProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  // Initialize state from cookie
  const [isDeveloperMode, setIsDeveloperMode] = React.useState<boolean>(() => {
    if (typeof document === 'undefined') return false;

    try {
      const cookieValue = document.cookie
        .split('; ')
        .find((row) => row.startsWith(DEVELOPER_MODE_COOKIE_NAME))
        ?.split('=')[1];

      return cookieValue === 'true';
    } catch (error) {
      console.error('Failed to read developer mode cookie', error);
      return false;
    }
  });

  // Toggle developer mode and update cookie
  const toggleDeveloperMode = React.useCallback(() => {
    const newValue = !isDeveloperMode;
    setIsDeveloperMode(newValue);

    // Update cookie
    document.cookie = `${DEVELOPER_MODE_COOKIE_NAME}=${newValue}; path=/; max-age=${DEVELOPER_MODE_COOKIE_MAX_AGE}`;
  }, [isDeveloperMode]);

  // Context value
  const value = React.useMemo(
    () => ({
      isDeveloperMode,
      toggleDeveloperMode,
    }),
    [isDeveloperMode, toggleDeveloperMode],
  );

  return (
    <DeveloperContext.Provider value={value}>
      {children}
    </DeveloperContext.Provider>
  );
}
