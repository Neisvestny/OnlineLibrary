import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/lib/avatar';
import { cn } from '@/lib/utils';

interface UserAvatarProps {
  username: string;
  avatarUrl?: string | null;
  className?: string;
  fallbackClassName?: string;
}

export function UserAvatar({
  username,
  avatarUrl,
  className,
  fallbackClassName,
}: UserAvatarProps) {
  return (
    <Avatar className={className}>
      {avatarUrl && <AvatarImage src={avatarUrl} alt={username} />}
      <AvatarFallback className={cn('bg-primary/10 text-primary', fallbackClassName)}>
        {getInitials(username)}
      </AvatarFallback>
    </Avatar>
  );
}
