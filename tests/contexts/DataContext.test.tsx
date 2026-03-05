import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useData, DataProvider } from '../../contexts/DataContext';
import { vi, describe, it, expect } from 'vitest';

describe('useData', () => {
    it('throws an error when used outside of a DataProvider', () => {
        // Suppress console.error for this test to avoid polluting the test output
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        const TestComponent = () => {
            useData();
            return <div>Test</div>;
        };

        expect(() => render(<TestComponent />)).toThrow('useData must be used within a DataProvider');

        consoleErrorSpy.mockRestore();
    });

    it('returns context value when used within a DataProvider', () => {
        let contextValue: any;

        const TestComponent = () => {
            contextValue = useData();
            return <div>Test</div>;
        };

        render(
            <DataProvider>
                <TestComponent />
            </DataProvider>
        );

        expect(contextValue).toBeDefined();
        expect(contextValue.data).toBeDefined();
        expect(typeof contextValue.updateData).toBe('function');
        expect(typeof contextValue.forceUpdate).toBe('function');
    });
});
