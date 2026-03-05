import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { DataProvider, useData } from './DataContext';

// A simple test component to consume the context
const TestComponent = ({ testAction }: { testAction: (context: any) => void }) => {
    const context = useData();

    // Call the test action with the context so tests can interact with it
    React.useEffect(() => {
        testAction(context);
    }, [context, testAction]);

    return (
        <div>
            <div data-testid="projects-count">{context.data.projects.length}</div>
            <div data-testid="user-settings-theme">{context.data.userSettings[0]?.theme}</div>
            <div data-testid="user-settings-type">{Array.isArray(context.data.userSettings) ? 'array' : 'not-array'}</div>
        </div>
    );
};

describe('DataContext', () => {
    it('should throw an error if useData is used outside of DataProvider', () => {
        // Suppress console.error for this specific test
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

        expect(() => {
            render(<TestComponent testAction={() => {}} />);
        }).toThrow('useData must be used within a DataProvider');

        consoleError.mockRestore();
    });

    it('should update an array field correctly while maintaining reference', () => {
        let updateData: any;
        let data: any;

        const testAction = (context: any) => {
            updateData = context.updateData;
            data = context.data;
        };

        render(
            <DataProvider>
                <TestComponent testAction={testAction} />
            </DataProvider>
        );

        // Get the original projects array reference
        const originalProjectsRef = data.projects;
        expect(Array.isArray(originalProjectsRef)).toBe(true);

        const newProjects = [
            { id: 999, title: 'New Project', description: 'Test', stageId: 1 }
        ];

        // Call updateData
        act(() => {
            updateData('projects', newProjects);
        });

        // Verify the DOM updated
        expect(screen.getByTestId('projects-count')).toHaveTextContent('1');

        // Verify the data updated
        expect(data.projects.length).toBe(1);
        expect(data.projects[0].id).toBe(999);

        // Verify the reference is maintained (this is the key part of the implementation)
        expect(data.projects).toBe(originalProjectsRef);
    });

    it('should update a non-array field by overriding it', () => {
        let updateData: any;
        let data: any;

        const testAction = (context: any) => {
            updateData = context.updateData;
            data = context.data;
        };

        // We need a non-array field to test the else branch.
        // We can temporarily modify the dataStore or mock it, but DataContext exports everything.
        // Wait, all fields in DataContext seem to be arrays, including userSettings.
        // Let's force a field to be a non-array by hacking dataStore just for the test.
        render(
            <DataProvider>
                <TestComponent testAction={testAction} />
            </DataProvider>
        );

        // Hack the data store for this specific test to have a non-array property
        const originalUserSettingsRef = data.userSettings;
        data.userSettings = { theme: 'dark', notifications: true };

        // Since we bypassed the setter for userSettings (it was an array in initial),
        // let's just make sure it's an object now.
        expect(Array.isArray(data.userSettings)).toBe(false);

        const newUserSettings = [{ theme: 'light', notifications: false }];

        act(() => {
            // @ts-ignore - bypassing strict type checking for the test
            updateData('userSettings', newUserSettings);
        });

        // Note: our TestComponent renders userSettings[0]?.theme and Array.isArray(context.data.userSettings)
        // Since we changed it to an object, userSettings[0] might be undefined.
        // But the else branch does: (dataStore as any)[key] = newData[0];
        // So dataStore.userSettings will become newUserSettings[0] which is { theme: 'light', notifications: false }

        // Verify the data updated
        expect(data.userSettings.theme).toBe('light');
        expect(data.userSettings.notifications).toBe(false);

        // It should NOT be the same reference anymore, it completely overrides
        expect(data.userSettings).not.toBe(originalUserSettingsRef);
        expect(Array.isArray(data.userSettings)).toBe(false);
    });

    it('should trigger a re-render when forceUpdate is called directly', () => {
        let forceUpdate: any;
        let renderCount = 0;

        const testAction = (context: any) => {
            forceUpdate = context.forceUpdate;
            renderCount++;
        };

        render(
            <DataProvider>
                <TestComponent testAction={testAction} />
            </DataProvider>
        );

        const initialRenderCount = renderCount;

        act(() => {
            forceUpdate();
        });

        // The component should have re-rendered, so the testAction should have been called again
        expect(renderCount).toBeGreaterThan(initialRenderCount);
    });
});
