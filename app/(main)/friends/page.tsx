'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getFollowers, getFollowing, isFollowing } from '@/services/follows'
import { searchUsers } from '@/services/users'
import { User } from '@/types'
import UserCard from '@/components/UserCard'
import TopBar from '@/components/TopBar'
import LoadingSpinner from '@/components/LoadingSpinner'

type Tab = 'discover' | 'followers' | 'following'

export default function FriendsPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>('discover')
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState<User[]>([])
  const [followers, setFollowers] = useState<User[]>([])
  const [following, setFollowing] = useState<User[]>([])
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)

  const loadFollowData = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const [followersData, followingData] = await Promise.all([
      getFollowers(user.id),
      getFollowing(user.id),
    ])
    setFollowers(followersData)
    setFollowing(followingData)
    setFollowingIds(new Set(followingData.map(u => u.id)))
    setLoading(false)
  }, [user])

  useEffect(() => {
    loadFollowData()
  }, [loadFollowData])

  useEffect(() => {
    if (!user || !query.trim()) {
      setSearchResults([])
      return
    }
    const timer = setTimeout(async () => {
      const results = await searchUsers(query, user.id)
      setSearchResults(results)
    }, 300)
    return () => clearTimeout(timer)
  }, [query, user])

  if (!user) return null

  const tabs: { key: Tab; label: string }[] = [
    { key: 'discover', label: 'Discover' },
    { key: 'followers', label: `Followers (${followers.length})` },
    { key: 'following', label: `Following (${following.length})` },
  ]

  const displayList = tab === 'followers' ? followers : following

  return (
    <div className="max-w-md mx-auto">
      <TopBar title="Friends" />

      <div className="px-4 pt-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search students..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-gray-100 rounded-full text-sm outline-none focus:ring-2 focus:ring-violet-300"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mt-3">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 py-3 text-xs font-semibold transition-colors ${
              tab === key
                ? 'text-violet-600 border-b-2 border-violet-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size={28} />
        </div>
      ) : (
        <div>
          {/* Search results overlay */}
          {query.trim() ? (
            searchResults.length === 0 ? (
              <p className="text-center text-sm text-gray-400 py-10">No users found</p>
            ) : (
              searchResults.map(u => (
                <UserCard
                  key={u.id}
                  user={u}
                  currentUserId={user.id}
                  initialFollowing={followingIds.has(u.id)}
                />
              ))
            )
          ) : tab === 'discover' ? (
            <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
              <div className="text-4xl mb-3">🔍</div>
              <p className="text-sm text-gray-500">Search for students by name to discover and connect</p>
            </div>
          ) : displayList.length === 0 ? (
            <p className="text-center text-sm text-gray-400 py-10">
              {tab === 'followers' ? 'No followers yet' : 'Not following anyone yet'}
            </p>
          ) : (
            displayList.map(u => (
              <UserCard
                key={u.id}
                user={u}
                currentUserId={user.id}
                initialFollowing={followingIds.has(u.id)}
              />
            ))
          )}
        </div>
      )}
    </div>
  )
}
