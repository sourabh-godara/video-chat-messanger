import { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { UserCheck, UserPlus } from 'lucide-react';
import { toast } from "sonner"
import LoadingSpinner from '@/components/ui/loading-spinner';
import { api } from '@/api/client'
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface Props {
    users: any[]
    friendRequests: any
}
export default function SearchResultCard({ users, friendRequests }: Props) {
    const [sentFriendRequests, setSentFriendRequests] = useState(new Set(friendRequests?.sentRequests?.map((req: any) => req.receiverId) || []));
    const [receivedFriendRequests] = useState(new Set(friendRequests?.receivedRequests?.map((req: any) => req.senderId) || []));
    const queryClient = useQueryClient();

    const sendRequestMutation = useMutation({
        mutationFn: async ({ userId, email }: { userId: string, email: string }) => {
            const { data } = await api.post('/friends/requests', { receiverId: userId });
            if (!data.success) {
                throw new Error(data.error || 'Failed to send request');
            }
            return { userId, email };
        },
        onSuccess: ({ userId }) => {
            setSentFriendRequests(prev => new Set([...Array.from(prev), userId]));
            queryClient.invalidateQueries({ queryKey: ['friendRequests'] });
            toast.success("Friend request sent!");
        },
        onError: (error: any) => {
            toast("Uh oh! Something went wrong.", {
                description: error.response?.data?.error || error.message || 'Something went wrong.',
            });
        }
    });

    const handleSendRequest = (userId: string, email: string) => {
        sendRequestMutation.mutate({ userId, email });
    };
    return (
        <ul className="space-y-3">
            {users?.map(user => (
                <li
                    key={user.id}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-zinc-900 rounded-lg transition-all hover:bg-gray-100"
                >
                    <div className="flex items-center space-x-3">
                        <Avatar>
                            <AvatarImage src={user.image || ''} alt={user.name || 'profile-pic'} />
                            <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{user.name}</span>
                    </div>
                    {sentFriendRequests.has(user.id) ? (
                        <Button size="sm" variant="outline" className="text-gray-600" disabled>
                            <UserCheck className="h-4 w-4 mr-1" />
                            Sent
                        </Button>
                    ) : receivedFriendRequests.has(user.id) ? (
                        <div className="space-x-2">
                            <Button size="sm" variant="outline" className="text-gray-600 hover:bg-green-100">
                                Accept
                            </Button>
                            <Button size="sm" variant="outline" className="text-gray-600 hover:bg-red-100">
                                Decline
                            </Button>
                        </div>
                    ) : (
                        <Button
                            size="sm"
                            variant="outline"
                            className="text-gray-600 hover:bg-gray-200"
                            onClick={() => handleSendRequest(user.id, user.email || '')}
                        >
                            {sendRequestMutation.isPending && sendRequestMutation.variables?.email === user.email ? <LoadingSpinner /> : <><UserPlus className="h-4 w-4 mr-1" />Add</>}
                        </Button>
                    )}
                </li>
            ))}
        </ul>
    )
}
