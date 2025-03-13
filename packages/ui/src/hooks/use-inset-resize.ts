import React from 'react';

export interface UseInsetResizeProps {
  /**
   * Direction of the resize handle
   * - 'left': Handle is on left side (for right-positioned panels)
   * - 'right': Handle is on right side (for left-positioned panels)
   */
  direction?: 'left' | 'right';

  /**
   * Current width of the panel
   */
  currentWidth: string;

  /**
   * Callback to update width when resizing
   */
  onResize: (width: string) => void;

  /**
   * Callback to toggle panel visibility
   */
  onToggle?: () => void;

  /**
   * Whether the panel is currently collapsed
   */
  isCollapsed?: boolean;

  /**
   * Minimum resize width
   */
  minResizeWidth?: string;

  /**
   * Maximum resize width
   */
  maxResizeWidth?: string;

  /**
   * Whether to enable auto-collapse when dragged below threshold
   */
  enableAutoCollapse?: boolean;

  /**
   * Auto-collapse threshold as percentage of minResizeWidth (0.0-1.0)
   */
  autoCollapseThreshold?: number;

  /**
   * Whether to enable drag functionality
   */
  enableDrag?: boolean;

  /**
   * Callback to update dragging rail state
   */
  setIsDraggingRail?: (isDragging: boolean) => void;

  /**
   * Cookie name for persisting width
   */
  widthCookieName?: string;

  /**
   * Cookie max age in seconds
   */
  widthCookieMaxAge?: number;
}

interface WidthUnit {
  value: number;
  unit: 'rem' | 'px';
}

/**
 * Parse width string into value and unit
 */
function parseWidth(width: string): WidthUnit {
  const unit = width.endsWith('rem') ? 'rem' : 'px';
  const value = Number.parseFloat(width);
  return { value, unit };
}

/**
 * Convert any width to pixels for calculations
 */
function toPx(width: string): number {
  const { value, unit } = parseWidth(width);
  return unit === 'rem' ? value * 16 : value;
}

/**
 * Format width value with unit
 */
function formatWidth(value: number, unit: 'rem' | 'px'): string {
  return `${unit === 'rem' ? value.toFixed(1) : Math.round(value)}${unit}`;
}

/**
 * A versatile hook for handling resizable inset panels
 * Works for both sidebar (left side) and artifacts (right side) panels
 */
export function useInsetResize({
  direction = 'right',
  currentWidth,
  onResize,
  onToggle,
  isCollapsed = false,
  minResizeWidth = '14rem',
  maxResizeWidth = '24rem',
  enableAutoCollapse = true,
  autoCollapseThreshold = 0.55,
  enableDrag = true,
  setIsDraggingRail = () => {},
  widthCookieName,
  widthCookieMaxAge = 60 * 60 * 24 * 7, // 1 week default
}: UseInsetResizeProps) {
  // Refs for tracking drag state
  const dragRef = React.useRef<HTMLButtonElement>(null);
  const isDragging = React.useRef(false);
  const startX = React.useRef(0);
  const startWidth = React.useRef(0);
  const isInteractingWithRail = React.useRef(false);
  const lastWidth = React.useRef(0);
  const lastLoggedWidth = React.useRef(0);

  // Calculate auto-collapse threshold
  const autoCollapseThresholdPx = React.useRef(
    enableAutoCollapse ? toPx(minResizeWidth) * autoCollapseThreshold : 0,
  );

  // Persist width to cookie if cookie name is provided
  const persistWidth = React.useCallback(
    (width: string) => {
      if (widthCookieName) {
        document.cookie = `${widthCookieName}=${width}; path=/; max-age=${widthCookieMaxAge}`;
      }
    },
    [widthCookieName, widthCookieMaxAge],
  );

  // Handle mouse down on resize handle
  const handleMouseDown = React.useCallback(
    (e: React.MouseEvent) => {
      isInteractingWithRail.current = true;

      if (!enableDrag || isCollapsed) {
        return;
      }

      startWidth.current = toPx(currentWidth);
      startX.current = e.clientX;
      lastWidth.current = startWidth.current;
      lastLoggedWidth.current = startWidth.current;

      e.preventDefault();
    },
    [enableDrag, isCollapsed, currentWidth],
  );

  // Handle mouse movement and resizing
  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isInteractingWithRail.current || isCollapsed) return;

      const deltaX = Math.abs(e.clientX - startX.current);
      if (!isDragging.current && deltaX > 5) {
        isDragging.current = true;
        setIsDraggingRail(true);
      }

      if (isDragging.current) {
        const { unit } = parseWidth(currentWidth);
        const minWidthPx = toPx(minResizeWidth);
        const maxWidthPx = toPx(maxResizeWidth);

        // Calculate delta based on direction
        // For left direction (artifacts panel), dragging left increases width
        // For right direction (sidebar panel), dragging right increases width
        const deltaWidth =
          direction === 'left'
            ? startX.current - e.clientX
            : e.clientX - startX.current;

        const newWidthPx = startWidth.current + deltaWidth;

        // Auto-collapse if enabled and dragged below threshold
        if (
          enableAutoCollapse &&
          onToggle &&
          newWidthPx < autoCollapseThresholdPx.current &&
          !isCollapsed
        ) {
          onToggle();
          isDragging.current = false;
          isInteractingWithRail.current = false;
          setIsDraggingRail(false);
          return;
        }

        // Clamp width between min and max
        const clampedWidthPx = Math.max(
          minWidthPx,
          Math.min(maxWidthPx, newWidthPx),
        );

        // Convert to the target unit
        const newWidth = unit === 'rem' ? clampedWidthPx / 16 : clampedWidthPx;

        // Use appropriate threshold based on unit
        const threshold = unit === 'rem' ? 0.1 : 1;
        if (
          Math.abs(newWidth - lastWidth.current / (unit === 'rem' ? 16 : 1)) >=
          threshold
        ) {
          const formattedWidth = formatWidth(newWidth, unit);
          onResize(formattedWidth);

          // Persist width if cookie name is provided
          persistWidth(formattedWidth);

          lastWidth.current = clampedWidthPx; // Store in px for consistent comparisons
        }
      }
    };

    const handleMouseUp = () => {
      if (!isInteractingWithRail.current) return;

      if (!isDragging.current && onToggle) {
        onToggle();
      }

      isDragging.current = false;
      isInteractingWithRail.current = false;
      lastWidth.current = 0;
      lastLoggedWidth.current = 0;
      setIsDraggingRail(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [
    onResize,
    onToggle,
    isCollapsed,
    currentWidth,
    minResizeWidth,
    maxResizeWidth,
    persistWidth,
    setIsDraggingRail,
    direction,
    enableAutoCollapse,
  ]);

  return {
    dragRef,
    isDragging,
    handleMouseDown,
  };
}
