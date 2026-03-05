import {
    projects as initialProjects,
    boards as initialBoards,
    stages as initialStages,
    tasks as initialTasks,
    tags as initialTags,
    comments as initialComments,
    activities as initialActivities,
    roadmapItems as initialRoadmapItems,
    custom_fields as initialCustomFields,
    board_notification_settings as initialBoardNotificationSettings,
    board_members as initialBoardMembers,
    time_logs as initialTimeLogs
} from '../data/mockData';
import { brands as initialBrands } from '../data/brandData';
import { clients as initialClients, invoices as initialInvoices, estimates as initialEstimates, userSettings as initialUserSettings } from '../data/paymentsData';
import { feedbackWebsites as initialFeedbackWebsites, feedbackMockups as initialFeedbackMockups, feedbackVideos as initialFeedbackVideos, feedbackComments as initialFeedbackComments } from '../data/feedbackData';
import { moodboards as initialMoodboards, moodboardItems as initialMoodboardItems } from '../data/moodboardData';
import { calendar_events as initialCalendarEvents } from '../data/calendarData';

const initialWidgets = [
  { id: 1, title: 'Total Revenue', content: '$45,231.89', change: '+20.1% from last month' },
  { id: 2, title: 'Subscriptions', content: '+2350', change: '+180.1% from last month' },
  { id: 3, title: 'Sales', content: '+12,234', change: '+19% from last month' },
  { id: 4, title: 'Active Now', content: '+573', change: '+201 since last hour' },
];

export const mockInitialData = {
    dashboardWidgets: initialWidgets,
    projects: initialProjects,
    boards: initialBoards,
    stages: initialStages,
    tasks: initialTasks,
    tags: initialTags,
    comments: initialComments,
    activities: initialActivities,
    roadmapItems: initialRoadmapItems,
    custom_fields: initialCustomFields,
    board_notification_settings: initialBoardNotificationSettings,
    board_members: initialBoardMembers,
    brands: initialBrands,
    clients: initialClients,
    invoices: initialInvoices,
    estimates: initialEstimates,
    userSettings: [initialUserSettings], // Admin panel works with arrays, so wrap it
    feedbackWebsites: initialFeedbackWebsites,
    feedbackMockups: initialFeedbackMockups,
    feedbackVideos: initialFeedbackVideos,
    feedbackComments: initialFeedbackComments,
    moodboards: initialMoodboards,
    moodboardItems: initialMoodboardItems,
    calendar_events: initialCalendarEvents,
    time_logs: initialTimeLogs,
};

export const fetchInitialData = async () => {
    // Simulate API delay
    return new Promise<typeof mockInitialData>((resolve) => {
        setTimeout(() => {
            resolve(mockInitialData);
        }, 300);
    });
};
