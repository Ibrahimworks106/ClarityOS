
// Simulates Google/GitHub API responses

export const mockDriveFolders = [
    { id: 'f1', name: 'Personal Documents', path: '/Personal', size: '1.2 GB', fileCount: 45 },
    { id: 'f2', name: 'Work Projects (Q4)', path: '/Work/Q4', size: '4.5 GB', fileCount: 120 },
    { id: 'f3', name: 'Receipts & Invoices', path: '/Financials/Receipts', size: '300 MB', fileCount: 200 },
    { id: 'f4', name: 'University Notes', path: '/Education', size: '800 MB', fileCount: 60 },
    { id: 'f5', name: 'Shared with me', path: '/Shared', size: '2.1 GB', fileCount: 30 },
];

export const mockCalendars = [
    { id: 'c1', name: 'primary@gmail.com', color: '#4285F4', type: 'primary' },
    { id: 'c2', name: 'Work Calendar', color: '#EA4335', type: 'work' },
    { id: 'c3', name: 'Family Events', color: '#F4B400', type: 'shared' },
    { id: 'c4', name: 'Holidays in US', color: '#34A853', type: 'public' },
];

export const mockGitHubRepos = [
    { id: 'r1', name: 'clarity-os-web', privacy: 'private', language: 'TypeScript', stars: 12, updated: '2 hours ago' },
    { id: 'r2', name: 'react-components-lib', privacy: 'public', language: 'JavaScript', stars: 450, updated: '1 day ago' },
    { id: 'r3', name: 'personal-portfolio', privacy: 'public', language: 'HTML/CSS', stars: 5, updated: '1 month ago' },
    { id: 'r4', name: 'dotfiles', privacy: 'private', language: 'Shell', stars: 1, updated: '3 days ago' },
];

export const mockGoogleAccounts = [
    { email: 'alex.doe@gmail.com', name: 'Alex Doe', avatar: 'https://ui-avatars.com/api/?name=Alex+Doe&background=0D8ABC&color=fff' },
    { email: 'alex.work@corp.com', name: 'Alex Doe (Work)', avatar: 'https://ui-avatars.com/api/?name=Alex+Work&background=EA4335&color=fff' },
];

export const mockGitHubAccounts = [
    { username: 'alexdev', name: 'Alex Developer', avatar: 'https://ui-avatars.com/api/?name=Alex+Dev&background=24292F&color=fff' },
];

export const simulateApiCall = <T>(data: T, delay = 800): Promise<T> => {
    return new Promise(resolve => setTimeout(() => resolve(data), delay));
};