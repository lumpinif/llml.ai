'use client';

import { createContext, useContext, useEffect, useState } from 'react';

interface OptInCardsContextType {
  isAuthCardClosed: boolean;
  closeAuthCard: () => void;
}

const OptInCardsContext = createContext<OptInCardsContextType | undefined>(
  undefined,
);

interface OptInCardClientProps {
  children: React.ReactNode;
  authCardState: boolean;
  authCardCookieKey: string;
  expiryHours: number;
}

/**
 * Client component that handles opt-in card state changes
 */
export function OptInCardsProvider({
  children,
  authCardState,
  authCardCookieKey,
  expiryHours,
}: OptInCardClientProps): React.ReactNode {
  const [isAuthCardClosed, setIsAuthCardClosed] =
    useState<boolean>(authCardState);

  // Set cookie with expiration
  const closeAuthCard = () => {
    const expiryDate = new Date();
    expiryDate.setTime(expiryDate.getTime() + expiryHours * 60 * 60 * 1000);

    document.cookie = `${authCardCookieKey}=true; expires=${expiryDate.toUTCString()}; path=/`;
    setIsAuthCardClosed(true);
  };

  // Listen for cookie changes (for cross-tab sync)
  useEffect(() => {
    const checkCookie = () => {
      const cookies = document.cookie.split(';');
      const authCardCookie = cookies.find((cookie) =>
        cookie.trim().startsWith(`${authCardCookieKey}=`),
      );

      if (authCardCookie) {
        const cardClosed = authCardCookie.split('=')[1] === 'true';
        setIsAuthCardClosed(cardClosed);
      } else {
        setIsAuthCardClosed(false);
      }
    };

    // Check on focus to handle cross-tab updates
    window.addEventListener('focus', checkCookie);

    return () => {
      window.removeEventListener('focus', checkCookie);
    };
  }, [authCardCookieKey]);

  const contextValue = {
    isAuthCardClosed,
    closeAuthCard,
  };

  return (
    <OptInCardsContext.Provider value={contextValue}>
      {children}
    </OptInCardsContext.Provider>
  );
}

export function useOptInCards(): OptInCardsContextType {
  const context = useContext(OptInCardsContext);

  if (context === undefined) {
    throw new Error(
      'useOptInCards must be used within an OptInCardsProvider component',
    );
  }

  return context;
}
