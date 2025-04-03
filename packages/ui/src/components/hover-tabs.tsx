'use client';

import { cn } from '@/lib/utils';
import { useCallback, useEffect, useRef, useState } from 'react';

const tabs = [
  'Account',
  'Preferences',
  'Activity',
  'Domains',
  'Usage',
  'Monitoring',
];

interface TabsProps {
  className?: string;
  children: React.ReactNode;
  variant?: 'vertical' | 'horizontal';
}

export function HoverTabs({
  className,
  children,
  variant = 'horizontal',
}: TabsProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoverStyle, setHoverStyle] = useState({});
  const [activeStyle, setActiveStyle] = useState(
    variant === 'horizontal'
      ? { left: '0px', width: '0px' }
      : { top: '0px', height: '0px' },
  );
  const tabRefs = useRef<(HTMLDivElement | null)[]>([]);

  const setTabRef = useCallback((el: HTMLDivElement | null, index: number) => {
    tabRefs.current[index] = el;
  }, []);

  useEffect(() => {
    if (hoveredIndex !== null) {
      const hoveredElement = tabRefs.current[hoveredIndex];
      if (hoveredElement) {
        if (variant === 'horizontal') {
          const { offsetLeft, offsetWidth } = hoveredElement;
          setHoverStyle({
            left: `${offsetLeft}px`,
            width: `${offsetWidth}px`,
          });
        } else {
          const { offsetTop, offsetHeight, offsetWidth } = hoveredElement;
          setHoverStyle({
            top: `${offsetTop}px`,
            height: `${offsetHeight}px`,
            width: `${offsetWidth}px`,
          });
        }
      }
    }
  }, [hoveredIndex, variant]);

  useEffect(() => {
    const activeElement = tabRefs.current[activeIndex];
    if (activeElement) {
      if (variant === 'horizontal') {
        const { offsetLeft, offsetWidth } = activeElement;
        setActiveStyle({
          left: `${offsetLeft}px`,
          width: `${offsetWidth}px`,
        });
      } else {
        const { offsetTop, offsetHeight } = activeElement;
        setActiveStyle({
          top: `${offsetTop}px`,
          height: `${offsetHeight}px`,
        });
      }
    }
  }, [activeIndex, variant]);

  useEffect(() => {
    requestAnimationFrame(() => {
      const overviewElement = tabRefs.current[0];
      if (overviewElement) {
        if (variant === 'horizontal') {
          const { offsetLeft, offsetWidth } = overviewElement;
          setActiveStyle({
            left: `${offsetLeft}px`,
            width: `${offsetWidth}px`,
          });
        } else {
          const { offsetTop, offsetHeight } = overviewElement;
          setActiveStyle({
            top: `${offsetTop}px`,
            height: `${offsetHeight}px`,
          });
        }
      }
    });
  }, [variant]);

  return (
    <div
      className={cn(
        'relative flex w-full border-none shadow-none',
        variant === 'horizontal'
          ? 'items-center justify-center'
          : 'flex-col items-start',
        className,
      )}
    >
      <div className="p-0">
        <div className="relative">
          {/* Hover Highlight */}
          <div
            className={cn(
              'absolute flex',
              variant === 'horizontal'
                ? 'h-[30px] items-center'
                : 'w-full justify-center',
              'rounded-[6px] bg-accent transition-all duration-300 ease-out',
            )}
            style={{
              ...hoverStyle,
              opacity: hoveredIndex !== null ? 1 : 0,
            }}
          />

          {/* Active Indicator */}
          <div
            className={`absolute ${
              variant === 'horizontal'
                ? 'bottom-[-6px] h-[2px]'
                : 'left-[-2px] w-[2px]'
            } bg-foreground transition-all duration-300 ease-out`}
            style={activeStyle}
          />

          {/* Tabs */}
          <div
            className={`relative flex ${
              variant === 'horizontal'
                ? 'items-center space-x-[6px]'
                : 'flex-col items-start space-y-2'
            }`}
          >
            {/* {tabs.map((tab, index) => (
              <button
                type="button"
                key={index}
                ref={(el) => setTabRef(el as unknown as HTMLDivElement, index)}
                className={`${
                  variant === 'horizontal' ? 'h-[30px]' : 'w-full text-left'
                } cursor-pointer rounded-[6px] bg-transparent px-3 py-2 transition-colors duration-300 ${
                  index === activeIndex
                    ? 'text-primary'
                    : 'text-muted-foreground'
                }`}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => setActiveIndex(index)}
                aria-selected={index === activeIndex}
                role="tab"
              >
                <div
                  className={`flex ${
                    variant === 'horizontal'
                      ? 'h-full items-center justify-center'
                      : 'items-start justify-start'
                  } whitespace-nowrap text-normal leading-5`}
                >
                  {tab}
                </div>
              </button>
            ))} */}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HoverTab({
  children,
  index,
  variant = 'horizontal',
  activeIndex,
  setActiveIndex,
  setHoveredIndex,
  setTabRef,
}: {
  children: React.ReactNode;
  index: number;
  variant?: 'vertical' | 'horizontal';
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  setHoveredIndex: (index: number | null) => void;
  setTabRef: (el: HTMLDivElement | null, index: number) => void;
}) {
  return (
    <button
      type="button"
      ref={(el) => setTabRef(el as unknown as HTMLDivElement, index)}
      className={`${
        variant === 'horizontal' ? 'h-[30px]' : 'w-full text-left'
      } cursor-pointer rounded-[6px] bg-transparent px-3 py-2 transition-colors duration-300 ${
        index === activeIndex ? 'text-primary' : 'text-muted-foreground'
      }`}
      onMouseEnter={() => setHoveredIndex(index)}
      onMouseLeave={() => setHoveredIndex(null)}
      onClick={() => setActiveIndex(index)}
      aria-selected={index === activeIndex}
      role="tab"
    >
      <div
        className={`flex ${
          variant === 'horizontal'
            ? 'h-full items-center justify-center'
            : 'items-start justify-start'
        } whitespace-nowrap text-normal leading-5`}
      >
        {children}
      </div>
    </button>
  );
}
