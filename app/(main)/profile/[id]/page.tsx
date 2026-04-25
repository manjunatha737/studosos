'use client'

import { useState, useEffect, use } from 'react'
import { MessageCircle } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { getUser } from '@/services/users'
import { getUserPosts } from '@/services/posts'
import { getFollowers, getFollowing, isFollowing, followUser, unfollowUser } from '@/services/follows'
import { Post, User } from '@/types'
import PostCard from '@/components/PostCard'
import Avatar from '@/components/Avatar'
import TopBar from '@/components/TopBar'
import LoadingSpinner from '@/components/LoadingSpinner'
import { usePosts } from '@/hooks/usePosts'

export default function UserProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { user: currentUser } = useAuth()
  const { handleToggleLike } = usePosts(currentUser?.id)
  const [profileUser, setProfileUser] = useState<User | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [followers, setFollowers] = useState(0)
  const [following, setFollowing] = useState(0)
  const [isFollow, setIsFollow] = useState(false)
  const [loading, setLoading] = useState(true)
  const [followLoading, setFollowLoading] = useState(false)

  useEffect(() => {
    if (!currentUser) return
    const load = async () => {
      const [userData, postsData, followersData, followingData, followStatus] = await Promise.all([
        getUser(id),
        getUserPosts(id, currentUser.id),
        getFollowers(id),
        getFollowing(id),
        isFollowing(currentUser.id, id),
      ])
      setProfileUser(userData)
      setPosts(postsData)
      setFollowers(followersData.length)
      setFollowing(followingData.length)
      setIsFollow(followStatus)
      setLoading(false)
    }
    load()
  }, [id, currentUser])

  const handleToggleFollow = async () => {
    if (!currentUser) return
    setFollowLoading(true)
    if (isFollow) {
      await unfollowUser(currentUser.id, id)
      setIsFollow(false)
      setFollowers(f => f - 1)
    } else {
      await followUser(currentUser.id, id)
      setIsFollow(true)
      setFollowers(f => f + 1)
    }
    setFollowLoading(false)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size={28} />
      </div>
    )
  }

  if (!profileUser || !currentUser) return null

  const isOwnProfile = currentUser.id === id

  return (
    <div className="max-w-md mx-auto">
      <TopBar title={profileUser.name || 'Profile'} />

      <div className="bg-white border-b border-gray-100 px-4 pt-6 pb-4">
        <div className="flex items-start gap-4">
          <Avatar src={profileUser.avatar_url} name={profileUser.name} size={80} />

          <div className="flex-1">
            <div className="flex gap-6 mt-2">
              <div className="text-center">
                <p className="font-bold text-lg text-gray-900">{posts.length}</p>
                <p className="text-xs text-gray-500">Posts</p>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg text-gray-900">{followers}</p>
                <p className="text-xs text-gray-500">Followers</p>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg text-gray-900">{following}</p>
                <p className="text-xs text-gray-500">Following</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <p className="font-bold text-gray-900">{profileUser.name}</p>
          <p className="text-xs text-gray-500">{profileUser.email}</p>
        </div>

        {!isOwnProfile && (
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleToggleFollow}
              disabled={followLoading}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-colors ${
                isFollow
                  ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  : 'bg-violet-600 text-white hover:bg-violet-700'
              }`}
            >
              {followLoading ? <LoadingSpinner size={16} /> : isFollow ? 'Following' : 'Follow'}
            </button>
            <Link
              href={`/chat/${id}`}
              className="flex items-center justify-center gap-2 flex-1 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl text-sm font-semibold transition-colors"
            >
              <MessageCircle size={16} />
              Message
            </Link>
          </div>
        )}
      </div>

      <div>
        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-6">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-sm text-gray-500">No posts yet</p>
          </div>
        ) : (
          posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              currentUser={currentUser}
              onLike={handleToggleLike}
            />
          ))
        )}
      </div>
    </div>
  )
}
