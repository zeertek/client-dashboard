import { describe, it, expect, beforeEach, vi } from 'vitest';
import { deleteCalendarEventById } from './calendarSync';
import { calendar_events } from '../data/calendarData';

describe('calendarSync', () => {
    describe('deleteCalendarEventById', () => {
        let initialLength: number;
        let eventIdToDelete: string;

        beforeEach(() => {
            // Ensure there are events in the array for testing
            if (calendar_events.length === 0) {
                calendar_events.push({
                    id: 'cal-manual-1',
                    title: 'Team Standup',
                    startDate: new Date().toISOString(),
                    endDate: new Date().toISOString(),
                    type: 'manual',
                    sourceId: null,
                    userId: 'user-1'
                });
            }
            initialLength = calendar_events.length;
            eventIdToDelete = calendar_events[0].id;
        });

        it('should delete a calendar event by its ID', () => {
            // Act
            deleteCalendarEventById(eventIdToDelete);

            // Assert
            expect(calendar_events.length).toBe(initialLength - 1);

            // Verify the specific event is gone
            const foundEvent = calendar_events.find(e => e.id === eventIdToDelete);
            expect(foundEvent).toBeUndefined();
        });

        it('should handle deleting a non-existent calendar event gracefully', () => {
            const nonExistentId = 'non-existent-id-123';
            const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

            // Act
            deleteCalendarEventById(nonExistentId);

            // Assert
            expect(calendar_events.length).toBe(initialLength); // Length shouldn't change
            expect(consoleWarnSpy).toHaveBeenCalledWith(`Could not find calendar event with ID: ${nonExistentId} to delete.`);

            consoleWarnSpy.mockRestore();
        });
    });
});
