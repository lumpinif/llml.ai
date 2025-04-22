'use client';

import { useLayoutEffect, useRef } from 'react';
import type { ComponentProps } from 'react';

export function useTextareaResize(
  value: ComponentProps<'textarea'>['value'],
  rows = 1,
) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const textArea = textareaRef.current;

    if (textArea) {
      // Get the line height to calculate minimum height based on rows
      const computedStyle = window.getComputedStyle(textArea);
      const lineHeight = Number.parseInt(computedStyle.lineHeight, 10) || 20;
      const padding =
        Number.parseInt(computedStyle.paddingTop, 10) +
        Number.parseInt(computedStyle.paddingBottom, 10);

      // Calculate minimum height based on rows
      const minHeight = lineHeight * rows + padding;

      // Only adjust height if there's content or we need to reset to minimum
      const hasContent = value && String(value).length > 0;

      if (hasContent) {
        // Reset height to auto first to get the correct scrollHeight
        textArea.style.height = '0px';
        const scrollHeight = Math.max(textArea.scrollHeight, minHeight);

        // Set the final height
        textArea.style.height = `${scrollHeight + 2}px`;
      } else {
        // When empty, just set to minimum height
        textArea.style.height = `${minHeight}px`;
      }
    }
  }, [textareaRef, value, rows]);

  return textareaRef;
}
