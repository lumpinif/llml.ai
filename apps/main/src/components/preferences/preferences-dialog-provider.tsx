'use client';

import type { UserProfileWithActiveSub } from '@llml/supabase/types';
import { useSidebar } from '@llml/ui/components/ui/sidebar';
import { type ReactNode, createContext, useContext, useState } from 'react';
import { DeveloperProvider } from '../preferences/developer-context';
import { ResponsivePreferencesDialog } from './responsive-preferences-dialog';

interface PreferencesContextType {
  isOpen: boolean;
  openPreferences: () => void;
  closePreferences: () => void;
  togglePreferences: () => void;
  setActiveSection: (section: string) => void;
  activeSection: string;
  userProfileWithActiveSub: UserProfileWithActiveSub | null;
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(
  undefined,
);

interface PreferencesDialogProviderProps {
  children: ReactNode;
  initialActiveSection?: string;
  userProfileWithActiveSub?: UserProfileWithActiveSub | null;
}

export function PreferencesDialogProvider({
  children,
  initialActiveSection = 'Account',
  userProfileWithActiveSub = null,
}: PreferencesDialogProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(initialActiveSection);

  const { isMobile, setOpenMobile } = useSidebar();

  const openPreferences = () => setIsOpen(true);
  const closePreferences = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
    setIsOpen(false);
  };
  const togglePreferences = () => setIsOpen((prev) => !prev);

  const value = {
    isOpen,
    openPreferences,
    closePreferences,
    togglePreferences,
    activeSection,
    setActiveSection,
    userProfileWithActiveSub,
  };

  return (
    <PreferencesContext.Provider value={value}>
      <DeveloperProvider>
        <ResponsivePreferencesDialog />
        {children}
      </DeveloperProvider>
    </PreferencesContext.Provider>
  );
}

/**
 * Custom hook to control the preferences dialog from any component
 *
 * @returns Object with methods and state to control the preferences dialog
 */
export function usePreferencesDialog() {
  const context = useContext(PreferencesContext);

  if (context === undefined) {
    throw new Error(
      'usePreferencesDialog must be used within a PreferencesProvider',
    );
  }

  const {
    isOpen,
    openPreferences,
    closePreferences,
    togglePreferences,
    activeSection,
    setActiveSection,
    userProfileWithActiveSub,
  } = context;

  /**
   * Opens the preferences dialog and optionally sets the active section
   */
  const openDialog = (section?: string) => {
    if (section) {
      setActiveSection(section);
    }
    openPreferences();
  };

  /**
   * Opens the account section of the preferences dialog
   */
  const openAccount = () => openDialog('Account');

  /**
   * Opens the billing section of the preferences dialog
   */
  const openBilling = () => openDialog('Billing');

  /**
   * Opens the appearance section of the preferences dialog
   */
  const openAppearance = () => openDialog('Appearance');

  /**
   * Opens the contacts & terms section of the preferences dialog
   */
  const openContactsTerms = () => openDialog('Contacts & terms');

  return {
    isOpen,
    openDialog,
    closeDialog: closePreferences,
    toggleDialog: togglePreferences,
    activeSection,
    setActiveSection,
    userProfileWithActiveSub,
    // Convenience methods
    openAccount,
    openBilling,
    openAppearance,
    openContactsTerms,
  };
}
