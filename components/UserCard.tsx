'use client'

import { useState } from 'react'
import Link from 'next/link'
import { User } from '@/types'
import { followUser, unfollowUser } from '@/services/follows'
import Avatar from './Avatar'
import LoadingSpinner from './LoadingSpinner'

interface UserCardProps {
  user: User
  currentUserId: string
  initialFollowing?: boolean
}

export default function UserCard({ user, currentUserId, initialFollowing = false }: UserCardProps) {
  const [isFollowing, setIsFollowing] = useState(initialFollowing)
  const [loading, setLoading] = useState(false)

  const handleToggleFollow = async () => {
    setLoading(true)
    if (isFollowing) {
      const ok = await unfollowUser(currentUserId, user.id)
      if (ok) setIsFollowing(false)
    } else {
      const ok = await followUser(currentUserId, user.id)
      if (ok) setIsFollowing(true)
    }
    setLoading(false)
  }

  return (
    <div className="flex items-center justify-between py-3 px-4">
      <Link href={`/profile/${user.id}`} className="flex items-center gap-3 flex-1 min-w-0">
        <Avatar src={user.avatar_url} name={user.name} size={44} />
        <div className="min-w-0">
          <p className="font-semibold text-sm text-gray-900 truncate">{user.name}</p>
          <p className="text-xs text-gray-400 truncate">{user.email}</p>
        </div>
      </Link>
      {user.id !== currentUserId && (
        <button
          onClick={handleToggleFollow}
          disabled={loading}
          className={`flex-shrink-0 ml-3 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
            isFollowing
              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              : 'bg-violet-600 text-white hover:bg-violet-700'
          }`}
        >
          {loading ? <LoadingSpinner size={16} /> : isFollowing ? 'Following' : 'Follow'}
        </button>
      )}
    </div>
  )
}
