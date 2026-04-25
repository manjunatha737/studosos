'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, Pencil, Camera, Check, X } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getUserPosts } from '@/services/posts'
import { getFollowers, getFollowing } from '@/services/follows'
import { updateUserProfile, uploadAvatar } from '@/services/users'
import { Post, User } from '@/types'
import PostCard from '@/components/PostCard'
import Avatar from '@/components/Avatar'
import TopBar from '@/components/TopBar'
import LoadingSpinner from '@/components/LoadingSpinner'
import { usePosts } from '@/hooks/usePosts'

export default function ProfilePage() {
  const { user, loading: authLoading, signOut } = useAuth()
  const router = useRouter()
  const { handleToggleLike } = usePosts(user?.id)
  const [posts, setPosts] = useState<Post[]>([])
  const [followers, setFollowers] = useState(0)
  const [following, setFollowing] = useState(0)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const [saving, setSaving] = useState(false)
  const [localUser, setLocalUser] = useState<User | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (user) {
      setLocalUser(user)
      setEditName(user.name || '')
    }
  }, [user])

  useEffect(() => {
    if (!user) return
    const load = async () => {
      const [postsData, followersData, followingData] = await Promise.all([
        getUserPosts(user.id, user.id),
        getFollowers(user.id),
        getFollowing(user.id),
      ])
      setPosts(postsData)
      setFollowers(followersData.length)
      setFollowing(followingData.length)
      setLoading(false)
    }
    load()
  }, [user])

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  const handleSaveProfile = async () => {
    if (!localUser || saving) return
    setSaving(true)
    const updated = await updateUserProfile(localUser.id, { name: editName })
    if (updated) setLocalUser(updated)
    setSaving(false)
    setEditing(false)
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !localUser) return
    setSaving(true)
    const url = await uploadAvatar(localUser.id, file)
    if (url) {
      const updated = await updateUserProfile(localUser.id, { avatar_url: url })
      if (updated) setLocalUser(updated)
    }
    setSaving(false)
  }

  const handlePostDelete = (postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId))
  }

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size={28} />
      </div>
    )
  }

  if (!localUser) return null

  return (
    <div className="max-w-md mx-auto">
      <TopBar
        title="Profile"
        right={
          <button
            onClick={handleSignOut}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition-colors"
          >
            <LogOut size={18} />
          </button>
        }
      />

      {/* Profile Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-6 pb-4">
        <div className="flex items-start gap-4">
          {/* Avatar with edit */}
          <div className="relative">
            <Avatar src={localUser.avatar_url} name={localUser.name} size={80} />
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 bg-violet-600 text-white rounded-full p-1.5 shadow-md"
            >
              <Camera size={12} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>

          {/* Stats */}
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

        {/* Name edit */}
        <div className="mt-4">
          {editing ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="flex-1 border border-violet-300 rounded-xl px-3 py-1.5 text-sm font-semibold text-gray-900 outline-none focus:ring-2 focus:ring-violet-300"
                autoFocus
              />
              <button onClick={handleSaveProfile} disabled={saving} className="text-green-500 hover:text-green-600">
                {saving ? <LoadingSpinner size={18} /> : <Check size={18} />}
              </button>
              <button onClick={() => { setEditing(false); setEditName(localUser.name) }} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <p className="font-bold text-gray-900">{localUser.name}</p>
              <button onClick={() => setEditing(true)} className="text-gray-400 hover:text-violet-600 transition-colors">
                <Pencil size={14} />
              </button>
            </div>
          )}
          <p className="text-xs text-gray-500 mt-0.5">{localUser.email}</p>
        </div>
      </div>

      {/* Posts Grid */}
      <div>
        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-6">
            <div className="text-4xl mb-3">✏️</div>
            <p className="text-sm text-gray-500">You haven&apos;t posted anything yet</p>
          </div>
        ) : (
          posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              currentUser={localUser}
              onLike={handleToggleLike}
              onDelete={handlePostDelete}
            />
          ))
        )}
      </div>
    </div>
  )
}
