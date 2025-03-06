'use client';

import { createContext, useContext, useEffect, useState } from 'react';

interface OptInCardContextType {
  isCardClosed: boolean;
  closeCard: () => void;
}

const OptInCardContext = createContext<OptInCardContextType | undefined>(
  undefined,
);

interface OptInCardClientProps {
  children: React.ReactNode;
  initialCardState: boolean;
  cookieKey: string;
  expiryHours: number;
}

/**
 * Client component that handles opt-in card state changes
 */
export function OptInCardClient({
  children,
  initialCardState,
  cookieKey,
  expiryHours,
}: OptInCardClientProps): React.ReactNode {
  const [isCardClosed, setIsCardClosed] = useState<boolean>(initialCardState);

  // Set cookie with expiration
  const closeCard = () => {
    const expiryDate = new Date();
    expiryDate.setTime(expiryDate.getTime() + expiryHours * 60 * 60 * 1000);

    document.cookie = `${cookieKey}=true; expires=${expiryDate.toUTCString()}; path=/`;
    setIsCardClosed(true);
  };

  // Listen for cookie changes (for cross-tab sync)
  useEffect(() => {
    const checkCookie = () => {
      const cookies = document.cookie.split(';');
      const cardCookie = cookies.find((cookie) =>
        cookie.trim().startsWith(`${cookieKey}=`),
      );

      if (cardCookie) {
        const cardClosed = cardCookie.split('=')[1] === 'true';
        setIsCardClosed(cardClosed);
      } else {
        setIsCardClosed(false);
      }
    };

    // Check on focus to handle cross-tab updates
    window.addEventListener('focus', checkCookie);

    return () => {
      window.removeEventListener('focus', checkCookie);
    };
  }, [cookieKey]);

  const contextValue = {
    isCardClosed,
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
    throw new Error(
      'useOptInCard must be used within an OptInCardClient component',
    );
  }

  return context;
}
