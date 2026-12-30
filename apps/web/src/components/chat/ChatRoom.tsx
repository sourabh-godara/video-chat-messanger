import { useEffect } from "react";
import MessageList from "./MessageList";
import { ChatInput } from "./ChatInput";
import { generateRoomId } from "@/lib/generateRoomId";
import type { ChatType } from "@repo/types";
import { useSocket } from "@/providers/SocketProvider";

interface ChatRoomProps {
  chat: ChatType["messages"];
  friendId: string;
  userId: string;
}

export default function ChatRoom({ chat, friendId, userId }: ChatRoomProps) {
  const { socket, joinRoom, sendMessage, loadMessages, joinedRooms, messages } =
    useSocket();
  const roomId = generateRoomId(userId, friendId);
  useEffect(() => {
    if (socket && roomId) {
      joinRoom(roomId);
    }
    loadMessages(chat);
    return () => {
      socket?.emit("leave_room", roomId);
    }
  }, [socket, roomId, loadMessages, joinRoom, chat]);
  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 overflow-y-auto">›
        <MessageList userId={userId} messages={messages} />
      </div>
      <ChatInput
        roomId={roomId}
        sendMessage={sendMessage}
        isJoined={joinedRooms.has(roomId)}
      />
    </div>
  );
}