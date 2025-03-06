'use client';

import { createContext, useContext, useEffect, useState } from 'react';

interface OptInCardsContextType {
  isAuthCardClosed: boolean;
  closeAuthCard: () => void;
  isCallToUpdateCardClosed: boolean;
  closeCallToUpdateCard: () => void;
}

const OptInCardsContext = createContext<OptInCardsContextType | undefined>(
  undefined,
);

interface OptInCardsProviderProps {
  children: React.ReactNode;
  authCardState: boolean;
  authCardCookieKey: string;
  callToUpdateCardState?: boolean;
  callToUpdateCardCookieKey?: string;
  expiryHours: number;
}

/**
 * Client component that handles opt-in card state changes
 */
export function OptInCardsProvider({
  children,
  authCardState,
  authCardCookieKey,
  callToUpdateCardState = false,
  callToUpdateCardCookieKey = '',
  expiryHours,
}: OptInCardsProviderProps): React.ReactNode {
  const [isAuthCardClosed, setIsAuthCardClosed] =
    useState<boolean>(authCardState);
  const [isCallToUpdateCardClosed, setIsCallToUpdateCardClosed] =
    useState<boolean>(callToUpdateCardState);

  // Set cookie with expiration for auth card
  const closeAuthCard = () => {
    const expiryDate = new Date();
    expiryDate.setTime(expiryDate.getTime() + expiryHours * 60 * 60 * 1000);

    document.cookie = `${authCardCookieKey}=true; expires=${expiryDate.toUTCString()}; path=/`;
    setIsAuthCardClosed(true);
  };

  // Set cookie with expiration for call-to-update card
  const closeCallToUpdateCard = () => {
    if (!callToUpdateCardCookieKey) return;
    
    const expiryDate = new Date();
    expiryDate.setTime(expiryDate.getTime() + expiryHours * 60 * 60 * 1000);

    document.cookie = `${callToUpdateCardCookieKey}=true; expires=${expiryDate.toUTCString()}; path=/`;
    setIsCallToUpdateCardClosed(true);
  };

  // Listen for cookie changes (for cross-tab sync)
  useEffect(() => {
    const checkCookies = () => {
      const cookies = document.cookie.split(';');
      
      // Check auth card cookie
      const authCardCookie = cookies.find((cookie) =>
        cookie.trim().startsWith(`${authCardCookieKey}=`),
      );

      if (authCardCookie) {
        const cardClosed = authCardCookie.split('=')[1] === 'true';
        setIsAuthCardClosed(cardClosed);
      } else {
        setIsAuthCardClosed(false);
      }

      // Check call-to-update card cookie if key is provided
      if (callToUpdateCardCookieKey) {
        const callToUpdateCookie = cookies.find((cookie) =>
          cookie.trim().startsWith(`${callToUpdateCardCookieKey}=`),
        );

        if (callToUpdateCookie) {
          const cardClosed = callToUpdateCookie.split('=')[1] === 'true';
          setIsCallToUpdateCardClosed(cardClosed);
        } else {
          setIsCallToUpdateCardClosed(false);
        }
      }
    };

    // Check on mount and on focus to handle cross-tab updates
    checkCookies();
    window.addEventListener('focus', checkCookies);

    return () => {
      window.removeEventListener('focus', checkCookies);
    };
  }, [authCardCookieKey, callToUpdateCardCookieKey]);

  const contextValue = {
    isAuthCardClosed,
    closeAuthCard,
    isCallToUpdateCardClosed,
    closeCallToUpdateCard,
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
