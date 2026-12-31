import React from 'react';
import { motion } from 'motion/react';
import { ClipboardList, Flower2, Home, ShoppingBag, Truck } from 'lucide-react';
import { PageId } from '../types/florihub';

interface BottomNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const ITEMS: {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'grower', label: 'Grower', icon: Flower2 },
  { id: 'buyer', label: 'Buyers', icon: ShoppingBag },
  { id: 'dispatch', label: 'Dispatch', icon: Truck },
  { id: 'settlements', label: 'GI Slip', icon: ClipboardList },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activePage, onNavigate }) => {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-jasmine-300/90 bg-jasmine-50/95 backdrop-blur-lg shadow-[0_-4px_20px_rgba(16,53,40,0.08)] md:hidden pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 px-1.5 py-1.5">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              whileTap={{ scale: 0.92 }}
              className={`relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-bold transition-colors ${
                isActive ? 'text-botanical-900' : 'text-ink-subtle hover:text-botanical-800'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-bottom-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-x-1 inset-y-0.5 rounded-xl bg-botanical-100/90"
                />
              )}
              <Icon
                className={`relative z-10 h-5 w-5 transition-transform ${
                  isActive ? 'scale-105 text-botanical-800' : ''
                }`}
              />
              <span className="relative z-10 truncate leading-tight">{item.label}</span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
};
