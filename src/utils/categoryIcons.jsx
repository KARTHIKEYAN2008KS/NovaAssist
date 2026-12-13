import {
  Info,
  Layers,
  CreditCard,
  UserCheck,
  Wrench,
  Headphones,
  Folder,
  Sparkles,
  ShieldCheck,
  BookOpen
} from 'lucide-react';

const ICON_MAP = {
  Info,
  Layers,
  CreditCard,
  UserCheck,
  Wrench,
  Headphones,
  Folder,
  Sparkles,
  ShieldCheck,
  BookOpen
};

export function CategoryIcon({ name, className = 'w-5 h-5' }) {
  const Icon = ICON_MAP[name] || Folder;
  return <Icon className={className} />;
}

export const AVAILABLE_ICON_NAMES = Object.keys(ICON_MAP);
