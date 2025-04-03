'use client';

import * as React from 'react';
import { useIsMobile } from './use-mobile';

export function useResponsiveWidth(
  defaultMobileWidth = '24rem',
  desktopWidthFraction = 1 / 3,
): string {
  const isMobile = useIsMobile();
  const [responsiveWidth, setResponsiveWidth] =
    React.useState(defaultMobileWidth);

  React.useEffect(() => {
    // Only calculate responsive width on client side
    if (typeof window === 'undefined') return;

    const calculateWidth = () => {
      if (isMobile) {
        setResponsiveWidth(defaultMobileWidth);
      } else {
        // Calculate width as a fraction of screen width
        const screenWidth = window.innerWidth;
        const calculatedWidth = Math.round(screenWidth * desktopWidthFraction);
        setResponsiveWidth(`${calculatedWidth}px`);
      }
    };

    // Calculate initial width
    calculateWidth();

    // Recalculate on window resize
    window.addEventListener('resize', calculateWidth);

    // Cleanup
    return () => window.removeEventListener('resize', calculateWidth);
  }, [isMobile, defaultMobileWidth, desktopWidthFraction]);

  return responsiveWidth;
}
