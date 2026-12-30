import { useState } from 'react'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Search, UserPlus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import FriendRequests from './FriendRequests'
import SearchFriend from './SearchFriend'
import { DialogTitle } from '@radix-ui/react-dialog'
import { api } from '@/api/client'
import { useQuery } from '@tanstack/react-query'

export default function AddFriendModal() {
    const [isAddFriendModalOpen, setIsAddFriendModalOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState<string>('')

    const { data: friendRequests, isLoading, error } = useQuery({
        queryKey: ['friendRequests'],
        queryFn: async () => {
            const { data } = await api.get('/friends/requests');
            if (!data.success) {
                throw new Error(data.error || 'Failed to fetch friend requests');
            }
            return data.data;
        },
        enabled: isAddFriendModalOpen,
    });
    return (
        <Dialog open={isAddFriendModalOpen} onOpenChange={setIsAddFriendModalOpen}>
            <DialogTrigger asChild>
                <Button variant='ghost' size='icon'>
                    <UserPlus className='h-5 w-5' />
                    <span className='sr-only'>Add Friend</span>
                </Button>
            </DialogTrigger>
            <DialogContent>
                <div className='flex flex-col overflow-hidden'>
                    <DialogTitle className='mb-4 px-2 text-xl font-semibold'>
                        Add Friends
                    </DialogTitle>
                    <div className='relative mb-6'>
                        <Input
                            type='text'
                            placeholder='Search users...'
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className=' mx-auto w-[97%] rounded-lg border-gray-300 py-2 pl-8 pr-8'
                        />
                        <Search className='absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400' />
                        {searchQuery && (
                            <Button
                                size='sm'
                                variant='ghost'
                                onClick={() => setSearchQuery('')}
                                className='absolute right-2 top-1/2 -translate-y-1/2 transform text-gray-400 hover:text-gray-600'
                            >
                                <X className='h-5 w-5' />
                            </Button>
                        )}
                    </div>
                </div>

                {error ? (
                    <p className="text-red-600">{error.message}</p>
                ) : isLoading ? (
                    <div className="flex justify-center items-center h-32">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                    </div>
                ) : (
                    <ScrollArea className='h-64 flex-grow px-2 pb-3'>
                        {searchQuery ? (
                            <SearchFriend
                                friendRequests={friendRequests}
                                searchQuery={searchQuery}
                            />
                        ) : (
                            <FriendRequests
                                receivedRequests={friendRequests?.receivedRequests || []}
                            />
                        )}
                    </ScrollArea>
                )}
            </DialogContent>
        </Dialog>
    )
}
