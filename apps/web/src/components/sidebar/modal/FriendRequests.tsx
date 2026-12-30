import { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui//button';
import { toast } from "sonner"
import LoadingSpinner from '@/components/ui/loading-spinner';
import { api } from '@/api/client'
import { useMutation, useQueryClient } from '@tanstack/react-query'

interface Props {
    receivedRequests: any[]
}
export default function FriendRequests({ receivedRequests }: Props) {
    const [newFriend, setNewFriend] = useState<string>('');
    const queryClient = useQueryClient();

    const requestMutation = useMutation({
        mutationFn: async ({ requestId, status }: { requestId: string, status: 'ACCEPTED' | 'DECLINED' }) => {
            const { data } = await api.patch(`/friends/requests/${requestId}`, { action: status });
            if (!data.success) {
                throw new Error(data.error || 'Failed to respond to request');
            }
            return { requestId, status };
        },
        onSuccess: ({ requestId, status }) => {
            if (status === 'ACCEPTED') {
                setNewFriend(requestId);
            }
            queryClient.invalidateQueries({ queryKey: ['friendRequests'] });
            queryClient.invalidateQueries({ queryKey: ['friends'] });
        },
        onError: (error: any) => {
            toast("Uh oh! Something went wrong.", {
                description: error.response?.data?.error || error.message || 'Something went wrong.',
            });
        }
    });

    const handleRequest = (requestId: string, status: 'ACCEPTED' | 'DECLINED') => {
        requestMutation.mutate({ requestId, status });
    };
    return (
        <>
            <h3 className="text-lg font-semibold mb-4">Friend Requests</h3>
            <ul className="space-y-3">
                {receivedRequests.map(({ id, sender }) => (
                    <li key={id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-zinc-900 rounded-lg transition-all hover:bg-gray-100">
                        <div className="flex items-center space-x-3">
                            <Avatar>
                                <AvatarImage src={sender.image!} alt={sender.name!} />
                                <AvatarFallback>{sender.name!.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{sender.name}</span>
                        </div>
                        {requestMutation.isPending && requestMutation.variables?.requestId === id ? <LoadingSpinner /> : newFriend == id ? <>
                            <Button size="sm" variant="outline" className="text-gray-800 bg-green-600 hover:bg-green-700">
                                Friends
                            </Button>
                        </> : (<div className="space-x-2">
                            <Button onClick={() => handleRequest(id, 'ACCEPTED')} size="sm" variant="outline" className="text-gray-600 hover:bg-green-100">
                                Accept
                            </Button>
                            <Button onClick={() => handleRequest(id, 'DECLINED')} size="sm" variant="outline" className="text-gray-600 hover:bg-red-100">
                                Decline
                            </Button>
                        </div>)}

                    </li>
                ))}
            </ul>
            {receivedRequests?.length === 0 && (
                <p className="text-center text-gray-500 mt-4">No pending friend requests</p>
            )}
        </>
    )

}
