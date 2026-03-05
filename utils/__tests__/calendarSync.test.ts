import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { updateCalendarEventById } from '../calendarSync';
import { calendar_events } from '../../data/calendarData';

// Mock the console methods to avoid cluttering test output
const originalConsoleLog = console.log;
const originalConsoleWarn = console.warn;

describe('updateCalendarEventById', () => {
    beforeEach(() => {
        console.log = vi.fn();
        console.warn = vi.fn();
        // Clear the array for isolated testing
        calendar_events.length = 0;
    });

    afterEach(() => {
        console.log = originalConsoleLog;
        console.warn = originalConsoleWarn;
    });

    it('should update an existing calendar event correctly', () => {
        const testEvent = {
            id: 'test-event-1',
            title: 'Original Title',
            startDate: '2023-01-01',
            endDate: '2023-01-02',
            type: 'manual',
            sourceId: null,
            userId: 'user-1'
        };
        calendar_events.push(testEvent as any);

        const updates = { title: 'Updated Title', startDate: '2023-01-05' };
        updateCalendarEventById('test-event-1', updates);

        const updatedEvent = calendar_events.find(e => e.id === 'test-event-1');
        expect(updatedEvent).toBeDefined();
        expect(updatedEvent!.title).toBe('Updated Title');
        expect(updatedEvent!.startDate).toBe('2023-01-05');
        expect(updatedEvent!.endDate).toBe('2023-01-02'); // unmodified
        expect(console.log).toHaveBeenCalledWith('Updated calendar event with ID: test-event-1');
    });

    it('should log a warning if the event is not found', () => {
        updateCalendarEventById('non-existent-id', { title: 'New Title' });

        expect(console.warn).toHaveBeenCalledWith('Could not find calendar event with ID: non-existent-id to update.');
        expect(calendar_events.length).toBe(0);
    });
});
