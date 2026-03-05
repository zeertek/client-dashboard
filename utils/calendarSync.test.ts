import { describe, it, expect } from 'vitest';
import { createCalendarEvent } from './calendarSync';
import { Task } from '../types';

describe('createCalendarEvent', () => {
    it('should throw an error when a task is missing a dueDate', () => {
        const taskWithoutDueDate: Task = {
            id: 'task-1',
            boardId: 'board-1',
            stageId: 'stage-1',
            title: 'Test Task Without Due Date',
            description: 'This is a test task',
            priority: 'Medium',
            dateAssigned: '2023-01-01T00:00:00Z',
            assignees: [],
            labelIds: [],
            attachments: [],
            createdAt: '2023-01-01T00:00:00Z',
            // dueDate is explicitly undefined or omitted
        };

        expect(() => {
            createCalendarEvent(taskWithoutDueDate, 'task');
        }).toThrowError("Task must have a due date to be added to calendar.");
    });
});
