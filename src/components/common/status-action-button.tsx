import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type StatusKind =
  | 'active'
  | 'verified'
  | 'featured'
  | 'sponsored';

type Appearance = 'icon' | 'button' | 'menu' | 'chip';

const BASE: Record<Appearance, string> = {
  icon: 'inline-flex items-center justify-center rounded-lg border p-2 transition disabled:cursor-not-allowed disabled:opacity-50',
  button:
    'inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
  chip: 'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
  menu: 'flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
};

const COLORS: Record<StatusKind, { on: string; off: string }> = {
  active: {
    on: 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100',
    off: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
  },
  verified: {
    on: 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100',
    off: 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100',
  },
  featured: {
    on: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100',
    off: 'border-amber-200 bg-white text-amber-700 hover:bg-amber-50',
  },
  sponsored: {
    on: 'border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100',
    off: 'border-violet-200 bg-white text-violet-700 hover:bg-violet-50',
  },
};

export function statusActionClass(
  kind: StatusKind,
  isOn: boolean,
  appearance: Appearance = 'button',
) {
  return `${BASE[appearance]} ${isOn ? COLORS[kind].on : COLORS[kind].off}`;
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  kind: StatusKind;
  isOn: boolean;
  appearance?: Appearance;
  children: ReactNode;
};

export function StatusActionButton({
  kind,
  isOn,
  appearance = 'button',
  className = '',
  type = 'button',
  children,
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={`${statusActionClass(kind, isOn, appearance)} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
