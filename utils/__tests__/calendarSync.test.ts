import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createCalendarEvent } from '../calendarSync';
import { calendar_events } from '../../data/calendarData';
import { Task, Invoice, RoadmapItem, FeedbackComment, CalendarEvent } from '../../types';

describe('createCalendarEvent', () => {
    beforeEach(() => {
        // Clear the array to ensure isolated tests
        calendar_events.length = 0;
    });

    it('should create an event from a task with a due date', () => {
        const task: Task = {
            id: 't1',
            boardId: 'b1',
            stageId: 's1',
            title: 'Test Task',
            description: 'Desc',
            priority: 'Medium',
            dateAssigned: '2023-01-01',
            assignees: [],
            labelIds: [],
            dueDate: '2023-12-31',
            attachments: [],
            createdAt: '2023-01-01'
        };

        const result = createCalendarEvent(task, 'task');

        expect(result).toMatchObject({
            title: 'Task: Test Task',
            startDate: '2023-12-31',
            endDate: '2023-12-31',
            type: 'task',
            sourceId: 't1',
            userId: 'user-1'
        });
        expect(result.id).toMatch(/^cal-task-/);
        expect(calendar_events).toHaveLength(1);
        expect(calendar_events[0]).toEqual(result);
    });

    it('should throw an error if a task lacks a due date', () => {
        const task: Task = {
            id: 't2',
            boardId: 'b1',
            stageId: 's1',
            title: 'No Due Date',
            description: 'Desc',
            priority: 'Low',
            dateAssigned: '2023-01-01',
            assignees: [],
            labelIds: [],
            attachments: [],
            createdAt: '2023-01-01'
        };

        expect(() => createCalendarEvent(task, 'task')).toThrow('Task must have a due date to be added to calendar.');
    });

    it('should create an event from an invoice', () => {
        const invoice: Invoice = {
            id: 'inv1',
            userId: 'user-1',
            clientId: 'c1',
            date: '2023-10-15',
            status: 'Sent',
            itemCategories: [],
            note: '',
            terms: '',
            totals: { subtotal: 100, totalNet: 100 },
            invoiceNumber: 'INV-001'
        };

        const result = createCalendarEvent(invoice, 'invoice');

        expect(result).toMatchObject({
            title: 'Invoice #INV-001 Due',
            startDate: '2023-10-15',
            endDate: '2023-10-15',
            type: 'invoice',
            sourceId: 'inv1',
            userId: 'user-1'
        });
        expect(result.id).toMatch(/^cal-invoice-/);
        expect(calendar_events).toHaveLength(1);
    });

    it('should create an event from a roadmap item', () => {
        const roadmapItem: RoadmapItem = {
            id: 'rm1',
            projectId: 'p1',
            title: 'Q1 Launch',
            description: 'Launch feature X',
            status: 'Planned',
            startDate: '2024-01-01',
            endDate: '2024-03-31',
            attachments: [],
            labelIds: []
        };

        const result = createCalendarEvent(roadmapItem, 'roadmap_item');

        expect(result).toMatchObject({
            title: 'Roadmap: Q1 Launch',
            startDate: '2024-01-01',
            endDate: '2024-03-31',
            type: 'roadmap_item',
            sourceId: 'rm1',
            userId: 'user-1'
        });
        expect(result.id).toMatch(/^cal-roadmap_item-/);
        expect(calendar_events).toHaveLength(1);
    });

    it('should create an event from a comment with a due date', () => {
        const comment: FeedbackComment = {
            id: 'c1',
            projectId: 'p1',
            targetId: 'tgt1',
            targetType: 'website',
            comment: 'Fix this long comment that needs to be truncated in the title',
            reporterId: 'reporter1',
            status: 'Active',
            timestamp: '2023-01-01',
            pin_number: 42,
            dueDate: '2023-11-01'
        };

        const result = createCalendarEvent(comment, 'comment');

        expect(result).toMatchObject({
            title: 'Comment #42: Fix this long comment that nee...',
            startDate: '2023-11-01',
            endDate: '2023-11-01',
            type: 'task', // Comments are displayed as tasks
            sourceId: 'c1',
            userId: 'reporter1'
        });
        expect(result.id).toMatch(/^cal-comment-/);
        expect(calendar_events).toHaveLength(1);
    });

    it('should throw an error if a comment lacks a due date', () => {
        const comment: FeedbackComment = {
            id: 'c2',
            projectId: 'p1',
            targetId: 'tgt1',
            targetType: 'website',
            comment: 'No due date',
            reporterId: 'reporter1',
            status: 'Active',
            timestamp: '2023-01-01',
            pin_number: 1
        };

        expect(() => createCalendarEvent(comment, 'comment')).toThrow('Comment must have a due date.');
    });

    it('should create a manual event', () => {
        const manualEvent: Omit<CalendarEvent, 'id'> = {
            title: 'Meeting',
            startDate: '2023-10-01',
            endDate: '2023-10-01',
            type: 'manual',
            sourceId: null,
            userId: 'user-1'
        };

        const result = createCalendarEvent(manualEvent, 'manual');

        expect(result).toMatchObject(manualEvent);
        expect(result.id).toMatch(/^cal-manual-/);
        expect(calendar_events).toHaveLength(1);
    });

    it('should throw an error for an unsupported event type', () => {
        const item: any = { id: 'test' };
        expect(() => createCalendarEvent(item, 'unsupported' as any)).toThrow('Unsupported event type for creation: unsupported');
    });

    it('should prevent duplicate events with the same sourceId', () => {
        const task: Task = {
            id: 't1',
            boardId: 'b1',
            stageId: 's1',
            title: 'Test Task',
            description: 'Desc',
            priority: 'Medium',
            dateAssigned: '2023-01-01',
            assignees: [],
            labelIds: [],
            dueDate: '2023-12-31',
            attachments: [],
            createdAt: '2023-01-01'
        };

        const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

        // Add first time
        createCalendarEvent(task, 'task');
        expect(calendar_events).toHaveLength(1);

        // Try adding same task again
        const updatedTask = { ...task, title: 'Updated Task' };
        createCalendarEvent(updatedTask, 'task');

        // Ensure length is still 1 and title is updated (as per duplicate logic)
        expect(calendar_events).toHaveLength(1);
        expect(calendar_events[0].title).toBe('Task: Updated Task');
        expect(consoleWarnSpy).toHaveBeenCalledWith('Event with sourceId t1 already exists. Skipping creation.');

        consoleWarnSpy.mockRestore();
    });
});
