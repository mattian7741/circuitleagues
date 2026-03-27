export type AppMode = 'marketplace' | 'matches' | 'active-session' | 'data-submission' | 'account';

export const APP_MODES: { id: AppMode; label: string }[] = [
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'matches', label: 'Matches' },
  { id: 'active-session', label: 'Active Session' },
  { id: 'data-submission', label: 'Data Submission' },
  { id: 'account', label: 'Account' },
];
