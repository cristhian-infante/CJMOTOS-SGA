import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { type User } from '@/types';

export function UserInfo({ user, showEmail = false }: { user: User; showEmail?: boolean }) {
    const getInitials = useInitials();

    // Construir el nombre completo a partir de nombre y apellido
    const fullName = `${user?.nombre || ''} ${user?.apellido || ''}`.trim();
    // Mostrar el nombre completo, si no existe mostrar username o email
    const displayName = fullName || user?.username || user?.email;
    const roluser = user?.roles?.[0];

    return (
        <>
            <Avatar className="h-8 w-8 overflow-hidden rounded-full">
                <AvatarImage src={user?.avatar} alt={displayName} />
                <AvatarFallback className="rounded-lg bg-neutral-200 text-black dark:bg-neutral-700 dark:text-white">
                    {getInitials(user)}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{displayName}</span>
                {showEmail && <span className="text-muted-foreground truncate text-xs">{roluser}</span>}
            </div>
        </>
    );
}
