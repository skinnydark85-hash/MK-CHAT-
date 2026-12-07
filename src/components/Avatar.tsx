import { useState } from 'react';
import { Users } from 'lucide-react';

interface AvatarProps {
  src?: string;
  name: string;
  isGroup?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  statusRing?: 'unseen' | 'seen' | 'none';
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-24 h-24 text-2xl',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function Avatar({
  src,
  name,
  isGroup = false,
  size = 'md',
  statusRing = 'none',
}: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  const ringClass =
    statusRing === 'unseen'
      ? 'ring-2 ring-[#25D366] ring-offset-2 ring-offset-white'
      : statusRing === 'seen'
        ? 'ring-2 ring-[#8696A0]/50 ring-offset-2 ring-offset-white'
        : '';

  const showImg = Boolean(src && !imgError);

  return (
    <div
      className={`relative shrink-0 rounded-full overflow-hidden flex items-center justify-center font-display font-semibold select-none ${SIZE_CLASSES[size]} ${ringClass} ${
        isGroup && !showImg
          ? 'bg-[#D9FDD3] text-[#075E54]'
          : !showImg
            ? 'bg-[#DFE5E7] text-[#3B4A54]'
            : 'bg-[#E9EDEF]'
      }`}
    >
      {showImg ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : isGroup ? (
        <Users className={size === 'xl' ? 'w-10 h-10' : size === 'sm' ? 'w-4 h-4' : 'w-6 h-6'} />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
