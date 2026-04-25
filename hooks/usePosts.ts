'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getPosts } from '@/services/posts'
import { toggleLike } from '@/services/likes'
import { Post } from '@/types'

export function usePosts(currentUserId: string | undefined) {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  const fetchPosts = useCallback(async () => {
    if (!currentUserId) return
    setLoading(true)
    const data = await getPosts(currentUserId)
    setPosts(data)
    setLoading(false)
  }, [currentUserId])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  useEffect(() => {
    if (!currentUserId) return
    const supabase = createClient()

    const channel = supabase
      .channel('posts-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
        fetchPosts()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'likes' }, () => {
        fetchPosts()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, () => {
        fetchPosts()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [currentUserId, fetchPosts])

  const handleToggleLike = async (postId: string, isLiked: boolean) => {
    if (!currentUserId) return

    // Optimistic update
    setPosts(prev =>
      prev.map(p =>
        p.id === postId
          ? {
              ...p,
              is_liked: !isLiked,
              likes_count: isLiked ? (p.likes_count || 1) - 1 : (p.likes_count || 0) + 1,
            }
          : p
      )
    )

    const success = await toggleLike(currentUserId, postId, isLiked)
    if (!success) {
      // Revert on failure
      setPosts(prev =>
        prev.map(p =>
          p.id === postId
            ? { ...p, is_liked: isLiked, likes_count: isLiked ? (p.likes_count || 0) + 1 : (p.likes_count || 1) - 1 }
            : p
        )
      )
    }
  }

  return { posts, loading, fetchPosts, handleToggleLike }
}
