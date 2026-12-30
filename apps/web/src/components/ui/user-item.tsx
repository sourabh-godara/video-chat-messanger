"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Link } from "react-router-dom";
import type { FriendType } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { toast } from "sonner";

export default function UserItem({
  key,
  friend,
}: {
  key: string;
  friend: FriendType;
}) {
  const queryClient = useQueryClient();

  const removeFriendMutation = useMutation({
    mutationFn: async (friendId: string) => {
      const { data } = await api.delete(`/friends/${friendId}`);
      if (!data.success) {
        throw new Error(data.error || "Failed to remove friend");
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friends"] });
      toast.success("Friend removed");
    },
    onError: (error: any) => {
      toast.error("Uh oh! Something went wrong.", {
        description: error.response?.data?.error || error.message || "Something went wrong.",
      });
    },
  });

  return (
    <div>
      <ContextMenu key={key}>
        <ContextMenuTrigger asChild>
          <Link
            to={`/c/${friend.id}`}
            className="flex items-center space-x-4 p-4 hover:bg-accent"
          >
            <Avatar className="h-9 w-9 rounded-full overflow-hidden">
              <AvatarImage
                className="h-full w-full object-cover"
                src={friend.image || ""}
                alt={friend.name || "profile-pic"}
              />
              <AvatarFallback className="rounded-full">
                {friend.name?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium leading-none">{friend.name}</p>
              <p className="text-sm text-muted-foreground">Tap to Chat!</p>
            </div>
          </Link>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Delete Chat</ContextMenuItem>
          <ContextMenuItem
            className="text-red-500"
            disabled={removeFriendMutation.isPending}
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              removeFriendMutation.mutate(friend.id);
            }}
          >
            {removeFriendMutation.isPending ? "Removing..." : "Remove"}
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
