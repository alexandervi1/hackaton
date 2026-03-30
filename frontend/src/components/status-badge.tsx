import { cn } from '@/lib/utils';

type BadgeVariant = 'pendiente' | 'aprobado' | 'rechazado' | 'puntual' | 'tardanza' | 'presente' | 'ausente';

interface StatusBadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  pendiente: 'bg-amber-100 text-amber-800 border-amber-200',
  aprobado: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  rechazado: 'bg-red-100 text-red-800 border-red-200',
  puntual: 'bg-blue-100 text-blue-800 border-blue-200',
  tardanza: 'bg-orange-100 text-orange-800 border-orange-200',
  presente: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  ausente: 'bg-slate-100 text-slate-800 border-slate-200',
};

export function StatusBadge({ variant, children, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
