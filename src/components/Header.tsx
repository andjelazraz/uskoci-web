import { Bell, ChevronDown, MapPin } from 'lucide-react';
import { CITIES } from '@/data';

interface HeaderProps {
  city: string;
  onCityChange: (city: string) => void;
  onNotifications: () => void;
}

export default function Header({ city, onCityChange, onNotifications }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-2 px-4 pb-3 pt-4">
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">
          uskoči<span className="text-emerald-600">.</span>
        </h1>

        <div className="flex items-center gap-2">
          <label className="relative">
            <span className="sr-only">Izaberi grad</span>
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <select
              value={city}
              onChange={(e) => onCityChange(e.target.value)}
              className="appearance-none rounded-full border border-neutral-200 bg-white py-2 pl-9 pr-8 text-sm font-semibold text-neutral-800 outline-none transition-colors hover:border-neutral-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <button
            onClick={onNotifications}
            className="relative rounded-full border border-neutral-200 bg-white p-2.5 text-neutral-600 transition-colors hover:bg-neutral-50 active:scale-95"
            aria-label="Obaveštenja"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[9px] font-bold text-white">
              3
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
