'use client';

import { useArtifactContent } from '@/hooks/use-artifact-content';
import type { UIArtifact } from '@/types/artifact/type';
import { focusChatInputTextArea } from '@llml/ui/components/chat/chat-input';
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

interface ArtifactContextType {
  isVisible: boolean;
  toggleVisibility: () => void;
  showArtifact: () => void;
  hideArtifact: () => void;
  width: string;
  setWidth: (width: string) => void;
  resetWidth: (onReset?: () => void) => void;
  isDraggingRail: boolean;
  setIsDraggingRail: (isDragging: boolean) => void;
  artifact: UIArtifact;
  setArtifact: (
    updaterFn: UIArtifact | ((currentArtifact: UIArtifact) => UIArtifact),
  ) => void;
  isFullWindow: boolean;
  toggleFullWindow: () => void;
  previousWidth: string;
}

const ArtifactContext = createContext<ArtifactContextType | undefined>(
  undefined,
);

export const ARTIFACT_VISIBILITY_COOKIE_NAME = 'artifacts:state';
export const ARTIFACT_WIDTH_COOKIE_NAME = 'artifacts:width';
export const ARTIFACT_FULL_WINDOW_COOKIE_NAME = 'artifacts:fullwindow';
export const ARTIFACT_PREVIOUS_WIDTH_COOKIE_NAME = 'artifacts:prevwidth';
export const ARTIFACT_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
export const DEFAULT_ARTIFACT_WIDTH = '40rem';

interface ArtifactProviderProps {
  children: ReactNode;
  defaultVisible?: boolean;
  defaultWidth?: string;
  defaultIsFullWindow?: boolean;
  defaultPreviousWidth?: string;
}

export function ArtifactStatesProvider({
  children,
  defaultVisible = false,
  defaultWidth = DEFAULT_ARTIFACT_WIDTH,
  defaultIsFullWindow = false,
  defaultPreviousWidth = DEFAULT_ARTIFACT_WIDTH,
}: ArtifactProviderProps) {
  const { artifact, setArtifact } = useArtifactContent();
  const [isVisible, _setIsVisible] = useState<boolean>(defaultVisible);
  const [width, setWidth] = useState<string>(defaultWidth);
  const [isDraggingRail, setIsDraggingRail] = useState<boolean>(false);
  const [isFullWindow, setIsFullWindow] =
    useState<boolean>(defaultIsFullWindow);
  const [previousWidth, setPreviousWidth] =
    useState<string>(defaultPreviousWidth);

  const toggleVisibility = useCallback(() => {
    _setIsVisible((prev) => !prev);
  }, []);

  const showArtifact = useCallback(() => {
    _setIsVisible(true);
  }, []);

  const hideArtifact = useCallback(() => {
    _setIsVisible(false);
  }, []);

  // Reset width to previous width or default width
  const resetWidth = useCallback(
    (onReset?: () => void) => {
      // Only take action if in full window mode
      if (isFullWindow) {
        // If we have a previous width, use that
        if (previousWidth && previousWidth !== width) {
          setWidth(previousWidth);
        } else {
          // Otherwise fall back to default width
          setWidth(DEFAULT_ARTIFACT_WIDTH);
        }

        // Exit full window mode
        setIsFullWindow(false);
        document.cookie = `${ARTIFACT_FULL_WINDOW_COOKIE_NAME}=false; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;

        // Save to cookie
        const newWidth =
          previousWidth && previousWidth !== width
            ? previousWidth
            : DEFAULT_ARTIFACT_WIDTH;

        document.cookie = `${ARTIFACT_WIDTH_COOKIE_NAME}=${encodeURIComponent(newWidth)}; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;
      }

      // Execute the callback if provided
      if (onReset) {
        onReset();
      }
    },
    [previousWidth, width, isFullWindow],
  );

  // Toggle between full window and previous width
  const toggleFullWindow = useCallback(() => {
    if (!isFullWindow) {
      // Save current width before going full window
      setPreviousWidth(width);
      setWidth('100vw');
      setIsFullWindow(true);

      // Save to cookies
      document.cookie = `${ARTIFACT_WIDTH_COOKIE_NAME}=100vw; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;
      document.cookie = `${ARTIFACT_PREVIOUS_WIDTH_COOKIE_NAME}=${encodeURIComponent(width)}; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;
      document.cookie = `${ARTIFACT_FULL_WINDOW_COOKIE_NAME}=true; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;
    } else {
      // Restore previous width
      setWidth(previousWidth);
      setIsFullWindow(false);

      // Save to cookies
      document.cookie = `${ARTIFACT_WIDTH_COOKIE_NAME}=${encodeURIComponent(previousWidth)}; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;
      document.cookie = `${ARTIFACT_FULL_WINDOW_COOKIE_NAME}=false; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;
    }
  }, [isFullWindow, width, previousWidth]);

  // Helper function to convert window width to the appropriate unit
  const getWindowWidthInUnit = useCallback(
    (unit: 'rem' | 'px' = 'rem'): string => {
      if (typeof window === 'undefined') return DEFAULT_ARTIFACT_WIDTH;

      if (unit === 'rem') {
        // Convert window width to rem (assuming 1rem = 16px)
        const widthInRem = window.innerWidth / 16;
        return `${widthInRem.toFixed(1)}rem`;
      } else {
        // Return window width in pixels
        return `${window.innerWidth}px`;
      }
    },
    [],
  );

  // Detect unit from width string
  const getUnitFromWidth = useCallback((widthStr: string): 'rem' | 'px' => {
    return widthStr.endsWith('rem') ? 'rem' : 'px';
  }, []);

  // Update width when in full window mode and window is resized
  useEffect(() => {
    if (!isFullWindow) return;

    // Get the unit from previous width
    const unit = getUnitFromWidth(previousWidth);

    // Initial update to set width to window width in the correct unit
    setWidth(getWindowWidthInUnit(unit));

    // Handle window resize
    const handleResize = () => {
      if (isFullWindow) {
        setWidth(getWindowWidthInUnit(unit));
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [isFullWindow, previousWidth, getWindowWidthInUnit, getUnitFromWidth]);

  // When rail dragging starts, disable full window mode
  const handleSetIsDraggingRail = useCallback(
    (isDragging: boolean) => {
      if (isDragging && isFullWindow) {
        setIsFullWindow(false);
        document.cookie = `${ARTIFACT_FULL_WINDOW_COOKIE_NAME}=false; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;
      }
      setIsDraggingRail(isDragging);
    },
    [isFullWindow],
  );

  // Sync visibility state with artifact & Save visibility state to cookie when it changes
  useEffect(() => {
    document.cookie = `${ARTIFACT_VISIBILITY_COOKIE_NAME}=${isVisible}; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;
  }, [isVisible]);

  // Sync width to cookie when it changes
  useEffect(() => {
    document.cookie = `${ARTIFACT_WIDTH_COOKIE_NAME}=${encodeURIComponent(width)}; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;
  }, [width]);

  // Add keyboard shortcut listeners
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      // Check for Ctrl+B or Meta+B (for Mac)
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
        event.preventDefault(); // Prevent default browser behavior
        toggleVisibility();
      }

      // Check for Ctrl+L or Meta+L (for Mac) to reset width when in full window mode
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'l') {
        event.preventDefault(); // Prevent default browser behavior (like focusing the address bar)
        resetWidth(() => focusChatInputTextArea());
      }
    };

    // Add event listener
    window.addEventListener('keydown', handleKeyDown);

    // Cleanup function to remove event listener
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [toggleVisibility, resetWidth]);

  const contextValue = useMemo(
    () => ({
      isVisible,
      toggleVisibility,
      showArtifact,
      hideArtifact,
      width,
      setWidth,
      resetWidth,
      isDraggingRail,
      setIsDraggingRail: handleSetIsDraggingRail,
      artifact,
      setArtifact,
      isFullWindow,
      toggleFullWindow,
      previousWidth,
    }),
    [
      isVisible,
      toggleVisibility,
      showArtifact,
      hideArtifact,
      width,
      setWidth,
      resetWidth,
      isDraggingRail,
      handleSetIsDraggingRail,
      artifact,
      setArtifact,
      isFullWindow,
      toggleFullWindow,
      previousWidth,
    ],
  );

  return (
    <ArtifactContext.Provider value={contextValue}>
      {children}
    </ArtifactContext.Provider>
  );
}

export function useArtifactStates(): ArtifactContextType {
  const context = useContext(ArtifactContext);
  if (context === undefined) {
    throw new Error('useArtifact must be used within an ArtifactsProvider');
  }
  return context;
}

export function useArtifactVisibility() {
  const context = useContext(ArtifactContext);
  if (!context) throw new Error('Must be used within ArtifactProvider');

  const {
    isVisible,
    showArtifact,
    hideArtifact,
    toggleVisibility,
    toggleFullWindow,
    isFullWindow,
    resetWidth,
  } = context;
  return {
    isVisible,
    showArtifact,
    hideArtifact,
    toggleVisibility,
    toggleFullWindow,
    isFullWindow,
    resetWidth,
  };
}
