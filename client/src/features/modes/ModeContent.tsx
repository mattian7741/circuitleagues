/**
 * Renders the current mode's view.
 */

import { useMode } from './ModeContext';
import { MarketplaceView } from './MarketplaceView';
import { MatchesView } from './MatchesView';
import { ActiveSessionView } from './ActiveSessionView';
import { DataSubmissionView } from './DataSubmissionView';
import { SessionView } from '@/features/auth';

export function ModeContent() {
  const { mode } = useMode();

  switch (mode) {
    case 'marketplace':
      return <MarketplaceView />;
    case 'matches':
      return <MatchesView />;
    case 'active-session':
      return <ActiveSessionView />;
    case 'data-submission':
      return <DataSubmissionView />;
    case 'account':
      return <SessionView />;
    default:
      return <MarketplaceView />;
  }
}
