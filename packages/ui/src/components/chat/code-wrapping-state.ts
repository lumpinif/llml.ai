'use client';

/**
 * Singleton state manager for code wrapping functionality
 * Provides a centralized way to manage wrapping state across all code blocks
 */
export const codeWrappingState = {
  isWrapped: false,
  listeners: new Set<(isWrapped: boolean) => void>(),
  
  /**
   * Toggle the wrapping state and notify all subscribers
   */
  toggle(): void {
    this.isWrapped = !this.isWrapped;
    if (typeof window !== 'undefined') {
      localStorage.setItem('code-wrapping-enabled', String(this.isWrapped));
    }
    this.notify();
  },
  
  /**
   * Set the wrapping state to a specific value and notify all subscribers
   */
  set(value: boolean): void {
    if (this.isWrapped === value) return; // No change, no notification
    this.isWrapped = value;
    if (typeof window !== 'undefined') {
      localStorage.setItem('code-wrapping-enabled', String(this.isWrapped));
    }
    this.notify();
  },
  
  /**
   * Subscribe to wrapping state changes
   * @returns Unsubscribe function
   */
  subscribe(listener: (isWrapped: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  },
  
  /**
   * Notify all subscribers of state change
   */
  notify(): void {
    for (const listener of this.listeners) {
      listener(this.isWrapped);
    }
  },
  
  /**
   * Initialize state from localStorage
   * Should be called on client-side only
   */
  initialize(): void {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('code-wrapping-enabled');
      if (stored !== null) {
        this.isWrapped = stored === 'true';
      }
    }
  }
};

/**
 * Custom hook for accessing the code wrapping state
 * Efficiently subscribes to state changes and updates only when necessary
 */
import { useEffect, useState } from 'react';

export function useCodeWrapping(): boolean {
  const [isWrapped, setIsWrapped] = useState(false);
  
  useEffect(() => {
    // Initialize on mount
    if (typeof window !== 'undefined') {
      codeWrappingState.initialize();
      setIsWrapped(codeWrappingState.isWrapped);
    }
    
    // Subscribe to changes
    const unsubscribe = codeWrappingState.subscribe(setIsWrapped);
    return unsubscribe;
  }, []);
  
  return isWrapped;
}
