import { WelcomeCard } from './WelcomeCard';
import { QuickActions } from './QuickActions';
import { SystemStatus } from './SystemStatus';

/**
 * Layout composition for everything below the AI Core on the Home page.
 * Two-column on desktop (welcome+actions / status), stacking on mobile.
 */
export function Dashboard() {
  return (
    <div className="w-full max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4 px-4 pb-16">
      <div className="lg:col-span-2 flex flex-col gap-4">
        <WelcomeCard />
        <QuickActions />
      </div>
      <div className="flex flex-col gap-4">
        <SystemStatus />
      </div>
    </div>
  );
}
