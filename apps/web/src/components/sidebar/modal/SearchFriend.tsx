import { useCallback, useEffect, useState } from 'react'
import SearchResultCard from './SearchResults';
import LoadingSpinner from '@/components/ui/loading-spinner';
import { api } from '@/api/client'

interface props {
    searchQuery: string,
    friendRequests: any
}
export default function SearchFriend({ friendRequests, searchQuery }: props) {
    const [filteredUsers, setFilteredUsers] = useState<any[]>([]);
    const [error, setError] = useState<string | undefined>()
    const [loading, setLoading] = useState(false);

    const handleSearch = useCallback(async () => {
        try {
            setLoading(true);
            const { data } = await api.get(`/users/search?q=${encodeURIComponent(searchQuery)}`);
            if (data.success) {
                setFilteredUsers(data.data);
            } else {
                throw new Error(data.error || 'Failed to search users');
            }
        } catch (error: any) {
            setError(error.response?.data?.error || error.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    }, [searchQuery]);

    useEffect(() => {
        if (searchQuery) {
            handleSearch();
        }
    }, [searchQuery, handleSearch]);

    if (error) {
        return (
            <div className="text-red-500 text-center text-sm">{error}</div>
        )
    }
    return (
        <div>
            <h3 className="text-lg font-semibold mb-4">Search Results</h3>

            {loading ? <LoadingSpinner className='w-full mt-14 text-center' text={'Searching'} /> : <SearchResultCard users={filteredUsers} friendRequests={friendRequests} />}

            {!loading && !filteredUsers.length && (
                <p className="text-center text-gray-500 mt-4">No users found</p>
            )}
        </div>
    )
}
