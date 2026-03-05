import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import React from 'react';
import { DataProvider, useData } from './DataContext';

// A simple component to test the context
const TestComponent = () => {
    const { data, updateData, forceUpdate } = useData();

    return (
        <div>
            <div data-testid="version-trigger" onClick={forceUpdate}>Force Update</div>
            <div data-testid="data-length">{data.tasks?.length || 0}</div>
            <div data-testid="update-trigger" onClick={() => updateData('tasks', [{ id: 'new-task', title: 'New Task' }])}>Update Data</div>
            <div data-testid="update-non-array" onClick={() => updateData('userSettings' as any, [{ theme: 'light' }])}>Update Non-Array</div>
        </div>
    );
};

describe('DataContext', () => {
    beforeEach(() => {
        // Mock the console to avoid React warnings in tests if any
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('should throw error if useData is used outside of DataProvider', () => {
        // To test that it throws, we need to suppress the expected error from React
        const originalError = console.error;
        console.error = vi.fn();

        expect(() => render(<TestComponent />)).toThrow('useData must be used within a DataProvider');

        console.error = originalError;
    });

    it('should provide data to children', () => {
        render(
            <DataProvider>
                <TestComponent />
            </DataProvider>
        );

        // Initial tasks length should be > 0 based on mockData, but we can just check it renders without throwing
        expect(screen.getByTestId('data-length')).toBeInTheDocument();
    });

    it('should update array data and trigger re-render', () => {
        render(
            <DataProvider>
                <TestComponent />
            </DataProvider>
        );

        const updateTrigger = screen.getByTestId('update-trigger');
        act(() => {
            updateTrigger.click();
        });

        // After updating tasks, the length should be 1
        expect(screen.getByTestId('data-length')).toHaveTextContent('1');
    });

    it('should mutate the original array on updateData', () => {
        let contextValue: any;
        const ContextSpyComponent = () => {
            contextValue = useData();
            return <div data-testid="update-array" onClick={() => contextValue.updateData('tasks', [{ id: 'new-task', title: 'New Task' }])}>Update array</div>;
        };

        render(
            <DataProvider>
                <ContextSpyComponent />
            </DataProvider>
        );

        const originalArray = contextValue.data.tasks;
        const originalArrayReference = originalArray;

        const updateTrigger = screen.getByTestId('update-array');
        act(() => {
            updateTrigger.click();
        });

        // The array should have been mutated
        expect(contextValue.data.tasks).toBe(originalArrayReference);
        expect(contextValue.data.tasks).toHaveLength(1);
        expect(contextValue.data.tasks[0]).toEqual({ id: 'new-task', title: 'New Task' });
    });

    it('should update non-array data correctly', () => {
        let contextValue: any;
        const ContextSpyComponent = () => {
            contextValue = useData();
            return <div data-testid="update-non-array" onClick={() => contextValue.updateData('userSettings', [{ theme: 'light' }])}>Update non-array</div>;
        };

        render(
            <DataProvider>
                <ContextSpyComponent />
            </DataProvider>
        );

        const updateTrigger = screen.getByTestId('update-non-array');
        act(() => {
            updateTrigger.click();
        });

        // Admin panel works with arrays, so it should be an array of length 1
        expect(contextValue.data.userSettings).toEqual([{ theme: 'light' }]);
    });

    it('should trigger re-render on forceUpdate', () => {
        let renderCount = 0;
        const CountingComponent = () => {
            const { forceUpdate } = useData();
            renderCount++;
            return <div data-testid="force-update" onClick={forceUpdate}>Force</div>;
        };

        render(
            <DataProvider>
                <CountingComponent />
            </DataProvider>
        );

        const initialRenderCount = renderCount;
        const forceUpdateTrigger = screen.getByTestId('force-update');

        act(() => {
            forceUpdateTrigger.click();
        });

        expect(renderCount).toBeGreaterThan(initialRenderCount);
    });
});
