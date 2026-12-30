import api from "@/api/client";
import ChatHeader from "@/components/chat/ChatHeader";
import ChatRoom from "@/components/chat/ChatRoom";
import { useAuthStore } from "@/store/authStore";
import { useQuery } from "@tanstack/react-query";
import { useParams } from 'react-router-dom';

export default function ChatPage() {
    const { friendId } = useParams();
    const userId = useAuthStore((state) => state.user?.id) as string;
    const { data: chats, isLoading, error } = useQuery({
        queryKey: ['chats', friendId],
        queryFn: async () => {
            const { data } = await api.get(`/chat/${friendId}`);
            if (!data.success) {
                throw new Error(data.error || 'Failed to load chats');
            }
            return data.data;
        },
        enabled: !!friendId
    });
    if (isLoading) {
        return <p className="m-auto">Loading...</p>;
    }
    if (error) return <p>Something went wrong!</p>;
    if (!chats?.messages.length) return <p>No messages yet.</p>;
    return (
        <div className="flex-1 flex flex-col">
            <ChatHeader user={chats?.user} />
            <ChatRoom chat={chats?.messages} friendId={friendId as string} userId={userId} />
        </div>
    );
}
