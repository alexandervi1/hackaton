import { MapPin, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GPSBannerProps {
  distance: number;
  allowedRadius: number;
}

export function GPSBanner({ distance, allowedRadius }: GPSBannerProps) {
  const isWithinRadius = distance <= allowedRadius;

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg p-4',
        isWithinRadius ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'
      )}
    >
      {isWithinRadius ? (
        <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
      ) : (
        <XCircle className="h-5 w-5 text-red-600 shrink-0" />
      )}
      <div className="flex items-center gap-2">
        <MapPin className={cn('h-4 w-4', isWithinRadius ? 'text-emerald-600' : 'text-red-600')} />
        <span className={cn('text-sm font-medium', isWithinRadius ? 'text-emerald-800' : 'text-red-800')}>
          {isWithinRadius
            ? `Dentro del radio permitido (${distance}m)`
            : `Fuera del radio (${distance}m) — No puede marcar`}
        </span>
      </div>
    </div>
  );
}
