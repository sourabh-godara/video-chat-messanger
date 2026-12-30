import { Skeleton } from "@/components/ui/skeleton";
import UserItem from "../ui/user-item";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";

export default function ChatList() {
  const { data: friends, isLoading, error } = useQuery({
    queryKey: ['friends'],
    queryFn: async () => {
      const { data } = await api.get('/friends');
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch friends');
      }
      return data.data;
    }
  });

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <div className="p-4 text-center text-sm text-red-500">
        Could not load friends
      </div>
    );
  }

  return (
    <>
      {friends?.map((friend: any) => (
        <UserItem key={friend.id} friend={friend} />
      ))}
      {(!friends || friends.length === 0) && (
        <div className="p-4 text-sm text-center text-gray-600">
          No Friends {`:(`}
        </div>
      )}
    </>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-2">
      {[...Array(3)].map((_, index) => (
        <div
          key={index}
          className="w-full rounded-lg p-4 flex items-center space-x-4"
        >
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-[200px]" />
            <Skeleton className="h-4 w-[150px]" />
          </div>
        </div>
      ))}
    </div>
  );
}
