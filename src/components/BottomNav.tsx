import { useState } from 'react';
import { Home, Search, Plus, MessageCircle, User } from 'lucide-react';

export type Tab = 'pocetna' | 'pretraga' | 'poruke' | 'profil';

interface BottomNavProps {
  active: Tab;
  onChange: (tab: Tab) => void;
  onPublish: () => void;
}

const items: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: 'pocetna', label: 'Početna', icon: Home },
  { id: 'pretraga', label: 'Pretraga', icon: Search },
  { id: 'poruke', label: 'Poruke', icon: MessageCircle },
  { id: 'profil', label: 'Profil', icon: User },
];

export default function BottomNav({ active, onChange, onPublish }: BottomNavProps) {
  const [pressed, setPressed] = useState(false);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200/80 bg-white/95 pb-safe backdrop-blur-md">
      <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-2 pt-2">
        {items.slice(0, 2).map(({ id, label, icon: Icon }) => (
          <NavButton
            key={id}
            label={label}
            active={active === id}
            onClick={() => onChange(id)}
          >
            <Icon className="h-5 w-5" />
          </NavButton>
        ))}

        <div className="flex justify-center">
          <button
            onClick={() => {
              setPressed(true);
              setTimeout(() => setPressed(false), 200);
              onPublish();
            }}
            className={`flex h-14 w-14 -mt-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 transition-all active:scale-90 hover:bg-emerald-700 ${
              pressed ? 'rotate-90' : ''
            }`}
            aria-label="Objavi oglas"
          >
            <Plus className="h-7 w-7" strokeWidth={2.5} />
          </button>
        </div>

        {items.slice(2).map(({ id, label, icon: Icon }) => (
          <NavButton
            key={id}
            label={label}
            active={active === id}
            onClick={() => onChange(id)}
          >
            <Icon className="h-5 w-5" />
          </NavButton>
        ))}
      </div>
    </nav>
  );
}

function NavButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition-colors ${
        active ? 'text-emerald-600' : 'text-neutral-400 hover:text-neutral-600'
      }`}
    >
      {children}
      {label}
    </button>
  );
}
