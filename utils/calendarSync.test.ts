import { describe, it, expect, beforeEach } from 'vitest';
import { updateSourceItemDate } from './calendarSync';
import { tasks, roadmapItems } from '../data/mockData';
import { invoices, estimates } from '../data/paymentsData';
import { feedbackComments } from '../data/feedbackData';

describe('updateSourceItemDate', () => {
    // Keep a backup of the original data to restore after each test if needed
    // However, since we're modifying exported let/const arrays directly, we
    // should just test the mutations and verify them. We can re-fetch original data
    // or just rely on the existing mock objects and verify their new values.

    it('should update task due date when type is task', () => {
        const taskId = tasks[0].id;
        const newDates = { startDate: '2025-01-01', endDate: '2025-12-31' };

        updateSourceItemDate(taskId, 'task', newDates);

        const updatedTask = tasks.find(t => t.id === taskId);
        expect(updatedTask?.dueDate).toBe(newDates.endDate);
    });

    it('should update comment due date when type is task and not found in tasks', () => {
        const commentId = feedbackComments[0].id;
        // Make sure this ID is not in tasks
        const isTask = tasks.find(t => t.id === commentId);
        expect(isTask).toBeUndefined();

        const newDates = { startDate: '2025-02-01', endDate: '2025-11-30' };

        updateSourceItemDate(commentId, 'task', newDates);

        const updatedComment = feedbackComments.find(c => c.id === commentId);
        expect(updatedComment?.dueDate).toBe(newDates.endDate);
    });

    it('should update roadmap item start and end date', () => {
        const roadmapId = roadmapItems[0].id;
        const newDates = { startDate: '2025-03-01', endDate: '2025-03-31' };

        updateSourceItemDate(roadmapId, 'roadmap_item', newDates);

        const updatedItem = roadmapItems.find(r => r.id === roadmapId);
        expect(updatedItem?.startDate).toBe(newDates.startDate);
        expect(updatedItem?.endDate).toBe(newDates.endDate);
    });

    it('should update invoice date', () => {
        const invoiceId = invoices[0].id;
        const newDates = { startDate: '2024-12-01', endDate: '2024-12-31' };

        updateSourceItemDate(invoiceId, 'invoice', newDates);

        const updatedInvoice = invoices.find(i => i.id === invoiceId);
        // Invoices only update their 'date' to the newDates.startDate
        expect(updatedInvoice?.date).toBe(newDates.startDate);
    });

    it('should update estimate date', () => {
        const estimateId = estimates[0].id;
        const newDates = { startDate: '2024-11-01', endDate: '2024-11-30' };

        updateSourceItemDate(estimateId, 'estimate', newDates);

        const updatedEstimate = estimates.find(e => e.id === estimateId);
        // Estimates only update their 'date' to the newDates.startDate
        expect(updatedEstimate?.date).toBe(newDates.startDate);
    });

    it('should do nothing for unsupported type', () => {
        // Find a random task
        const taskId = tasks[0].id;
        const oldDueDate = tasks[0].dueDate;

        const newDates = { startDate: '2023-01-01', endDate: '2023-12-31' };

        // This should hit the default branch and do nothing
        // @ts-ignore - passing an invalid type intentionally to test default branch
        updateSourceItemDate(taskId, 'invalid_type', newDates);

        const task = tasks.find(t => t.id === taskId);
        // Due date should remain unchanged
        expect(task?.dueDate).toBe(oldDueDate);
    });

    it('should do nothing if item is not found', () => {
        const fakeId = 'this-id-does-not-exist';
        const newDates = { startDate: '2023-01-01', endDate: '2023-12-31' };

        // Should not throw an error, just return early
        expect(() => {
            updateSourceItemDate(fakeId, 'task', newDates);
            updateSourceItemDate(fakeId, 'roadmap_item', newDates);
            updateSourceItemDate(fakeId, 'invoice', newDates);
            updateSourceItemDate(fakeId, 'estimate', newDates);
        }).not.toThrow();
    });
});
