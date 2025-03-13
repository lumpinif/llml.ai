'use client';

import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

interface ArtifactsContextType {
  isVisible: boolean;
  toggleVisibility: () => void;
  showArtifacts: () => void;
  hideArtifacts: () => void;
}

const ArtifactsContext = createContext<ArtifactsContextType | undefined>(
  undefined,
);

const ARTIFACTS_VISIBILITY_KEY = 'artifacts-visibility';

interface ArtifactsProviderProps {
  children: ReactNode;
}

export function ArtifactsProvider({ children }: ArtifactsProviderProps) {
  // Default to visible as per requirements
  const [isVisible, setIsVisible] = useState<boolean>(false);

  const toggleVisibility = () => setIsVisible((prev) => !prev);
  const showArtifacts = () => setIsVisible(true);
  const hideArtifacts = () => setIsVisible(false);

  // Load saved state on mount
  useEffect(() => {
    const savedVisibility = localStorage.getItem(ARTIFACTS_VISIBILITY_KEY);
    if (savedVisibility !== null) {
      setIsVisible(savedVisibility === 'true');
    }
  }, []);

  // Save state on change
  useEffect(() => {
    localStorage.setItem(ARTIFACTS_VISIBILITY_KEY, isVisible.toString());
  }, [isVisible]);

  // Add keyboard shortcut listener for Ctrl+B
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      // Check for Ctrl+B (keyCode 66 is 'b')
      if (event.ctrlKey && event.key.toLowerCase() === 'b') {
        event.preventDefault(); // Prevent default browser behavior
        toggleVisibility();
      }
    };

    // Add event listener
    window.addEventListener('keydown', handleKeyDown);

    // Cleanup function to remove event listener
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <ArtifactsContext.Provider
      value={{ isVisible, toggleVisibility, showArtifacts, hideArtifacts }}
    >
      {children}
    </ArtifactsContext.Provider>
  );
}

export function useArtifacts(): ArtifactsContextType {
  const context = useContext(ArtifactsContext);
  if (context === undefined) {
    throw new Error('useArtifacts must be used within an ArtifactsProvider');
  }
  return context;
}
