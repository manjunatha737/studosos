'use client'

import { useState, useEffect, use } from 'react'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { getPost } from '@/services/posts'
import { toggleLike } from '@/services/likes'
import { Post } from '@/types'
import PostCard from '@/components/PostCard'
import LoadingSpinner from '@/components/LoadingSpinner'

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { user } = useAuth()
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    getPost(id, user.id).then(data => {
      setPost(data)
      setLoading(false)
    })
  }, [id, user])

  const handleLike = async (postId: string, isLiked: boolean) => {
    if (!user || !post) return
    setPost(p => p ? {
      ...p,
      is_liked: !isLiked,
      likes_count: isLiked ? (p.likes_count || 1) - 1 : (p.likes_count || 0) + 1,
    } : p)
    const success = await toggleLike(user.id, postId, isLiked)
    if (!success) {
      setPost(p => p ? {
        ...p,
        is_liked: isLiked,
        likes_count: isLiked ? (p.likes_count || 0) + 1 : (p.likes_count || 1) - 1,
      } : p)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size={28} />
      </div>
    )
  }

  if (!post || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-gray-500">Post not found</p>
        <Link href="/" className="text-violet-600 text-sm font-semibold">Go home</Link>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto">
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 flex items-center gap-3 px-4 h-14">
        <Link href="/" className="text-gray-500 hover:text-gray-700">
          <ArrowLeft size={22} />
        </Link>
        <h1 className="font-semibold text-gray-900">Post</h1>
      </header>
      <PostCard
        post={post}
        currentUser={user}
        onLike={handleLike}
        onDelete={() => {}}
      />
    </div>
  )
}
