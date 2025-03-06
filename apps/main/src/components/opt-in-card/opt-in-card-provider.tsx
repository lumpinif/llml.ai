'use client';

import { createContext, useContext, useEffect, useState } from 'react';

// Constants
const OPT_IN_CARD_STORAGE_KEY = 'opt-in-card-closed';
const STORAGE_EXPIRY_HOURS = 24;

interface OptInCardContextType {
  isCardClosed: boolean | null;
  closeCard: () => void;
}

const OptInCardContext = createContext<OptInCardContextType | undefined>(
  undefined,
);

interface OptInCardProviderProps {
  children: React.ReactNode;
  initialCardState?: boolean | null;
}

/**
 * Helper function to set localStorage with expiration
 */
function setLocalStorageWithExpiry(
  key: string,
  value: string,
  expiryHours: number,
): void {
  if (typeof window === 'undefined') return;

  const now = new Date();
  const item = {
    value: value,
    expiry: now.getTime() + expiryHours * 60 * 60 * 1000,
  };

  try {
    localStorage.setItem(key, JSON.stringify(item));
  } catch (e) {
    console.error('Error setting localStorage item:', e);
  }
}

/**
 * Helper function to get localStorage value with expiry check
 */
function getLocalStorageWithExpiry(key: string): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const itemStr = localStorage.getItem(key);
    // Return null if item doesn't exist
    if (!itemStr) return null;

    const item = JSON.parse(itemStr);
    const now = new Date();

    // Return null if expired
    if (now.getTime() > item.expiry) {
      localStorage.removeItem(key);
      return null;
    }

    return item.value;
  } catch (e) {
    console.error('Error getting localStorage item:', e);
    return null;
  }
}

export function OptInCardProvider({
  children,
  initialCardState = null,
}: OptInCardProviderProps) {
  // Initialize with null to indicate loading state
  const [isCardClosed, setIsCardClosed] = useState<boolean | null>(
    initialCardState,
  );
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    // Check localStorage on mount
    const cardClosed = getLocalStorageWithExpiry(OPT_IN_CARD_STORAGE_KEY);
    setIsCardClosed(cardClosed === 'true');

    // Listen for storage events (for cross-tab sync)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === OPT_IN_CARD_STORAGE_KEY) {
        try {
          if (!e.newValue) {
            setIsCardClosed(false);
            return;
          }

          const item = JSON.parse(e.newValue);
          const now = new Date();

          if (now.getTime() > item.expiry) {
            setIsCardClosed(false);
          } else {
            setIsCardClosed(item.value === 'true');
          }
        } catch (err) {
          setIsCardClosed(false);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const closeCard = () => {
    setLocalStorageWithExpiry(
      OPT_IN_CARD_STORAGE_KEY,
      'true',
      STORAGE_EXPIRY_HOURS,
    );
    setIsCardClosed(true);
  };

  // Use the initial state until the component is mounted
  const contextValue = {
    isCardClosed: isMounted ? isCardClosed : initialCardState,
    closeCard,
  };

  return (
    <OptInCardContext.Provider value={contextValue}>
      {children}
    </OptInCardContext.Provider>
  );
}

export function useOptInCard(): OptInCardContextType {
  const context = useContext(OptInCardContext);

  if (context === undefined) {
    throw new Error('useOptInCard must be used within an OptInCardProvider');
  }

  return context;
}
