import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ScanFace, Camera, LineChart, Bot, Settings } from 'lucide-react';
import { cn } from '@/lib/cn';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/human-state', label: 'Human State', icon: ScanFace },
  { to: '/camera', label: 'Camera', icon: Camera },
  { to: '/analytics', label: 'Analytics', icon: LineChart },
  { to: '/assistant', label: 'Assistant', icon: Bot },
  { to: '/settings', label: 'Settings', icon: Settings },
];

/**
 * Persistent top navigation. Uses NavLink's active state to drive both
 * text color and a shared layoutId highlight pill, so switching routes
 * animates the pill to its new position instead of popping.
 */
export function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 24 }}
      className="fixed top-4 left-1/4 -translate-x-1/2 z-50 w-[min(94vw,880px)]"
    >
      <nav className="glass-panel flex items-center justify-between gap-1 rounded-full px-2 py-2">
        <div className="flex items-center gap-1.5 pl-3 pr-1 shrink-0">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_2px_rgba(52,211,153,0.6)]" />
          <span className="font-display text-sm font-semibold tracking-wide text-slate-100 hidden sm:inline">
            MoodOS
          </span>
        </div>

        <ul className="flex items-center gap-0.5 overflow-x-auto scrollbar-none">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors focus-ring',
                    isActive ? 'text-cyan-300' : 'text-slate-400 hover:text-slate-200'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-cyan-400/10 border border-cyan-400/30"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                    <Icon size={15} strokeWidth={2} />
                    <span className="hidden md:inline">{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </motion.header>
  );
}
