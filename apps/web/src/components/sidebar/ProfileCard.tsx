import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAuthStore } from '@/store/authStore';
export default function ProfileCard() {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

    const initials = user?.name?.[0]?.toUpperCase() || 'U';

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" className="flex-1 justify-start text-left font-normal">
                    <div className="flex items-center">
                        <Avatar className=' size-9'>
                            <AvatarImage src={user?.image ?? undefined} alt={user?.name ?? 'Profile avatar'} />
                            <AvatarFallback delayMs={600}>{initials}</AvatarFallback>
                        </Avatar>
                        <div className="ml-2">
                            <p className="text-sm font-medium leading-none">{user?.name || 'Unknown User'}</p>
                            <p className="text-xs text-muted-foreground">{user?.email || 'No email provided'}</p>
                        </div>
                    </div>
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>User Profile</DialogTitle>
                </DialogHeader>
                <div className="flex items-center space-x-4">
                    <Avatar className="h-20 w-20">
                        <AvatarImage src={user?.image ?? undefined} alt={user?.name ?? 'Profile avatar'} />
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                        <h2 className="text-xl font-bold">{user?.name || 'Unknown User'}</h2>
                        <p className="text-sm text-muted-foreground">{user?.email || 'No email provided'}</p>
                    </div>
                    <div>
                        <Button variant="destructive" onClick={() => logout()}>
                            Log Out
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
