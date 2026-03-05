import { renderHook, act } from '@testing-library/react';
import { useAdmin, AdminProvider } from './AdminContext';
import { describe, it, expect, vi } from 'vitest';
import React from 'react';

describe('AdminContext', () => {
  describe('useAdmin', () => {
    it('throws an error if used outside of AdminProvider', () => {
      // Suppress console.error since React logs errors when an error is thrown in render
      const originalError = console.error;
      console.error = vi.fn();

      expect(() => renderHook(() => useAdmin())).toThrow(
        'useAdmin must be used within an AdminProvider'
      );

      console.error = originalError;
    });

    it('returns default context values when wrapped in AdminProvider', () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AdminProvider>{children}</AdminProvider>
      );

      const { result } = renderHook(() => useAdmin(), { wrapper });

      expect(result.current.isAdminMode).toBe(false);
      expect(result.current.userRole).toBe('admin');
      expect(typeof result.current.toggleAdminMode).toBe('function');
    });

    it('toggles isAdminMode when toggleAdminMode is called', () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AdminProvider>{children}</AdminProvider>
      );

      const { result } = renderHook(() => useAdmin(), { wrapper });

      expect(result.current.isAdminMode).toBe(false);

      act(() => {
        result.current.toggleAdminMode();
      });

      expect(result.current.isAdminMode).toBe(true);

      act(() => {
        result.current.toggleAdminMode();
      });

      expect(result.current.isAdminMode).toBe(false);
    });
  });
});
