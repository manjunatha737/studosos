'use client'

import { useAuth } from '@/hooks/useAuth'
import { usePosts } from '@/hooks/usePosts'
import PostCard from '@/components/PostCard'
import TopBar from '@/components/TopBar'
import LoadingSpinner from '@/components/LoadingSpinner'
import { BookOpen } from 'lucide-react'

export default function HomePage() {
  const { user, loading: authLoading } = useAuth()
  const { posts, loading, fetchPosts, handleToggleLike } = usePosts(user?.id)

  if (authLoading || loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-purple-700 rounded-2xl flex items-center justify-center">
          <BookOpen size={24} className="text-white" />
        </div>
        <LoadingSpinner size={28} />
      </div>
    )
  }

  if (!user) return null

  const handlePostUpdate = (postId: string, content: string) => {
    fetchPosts()
  }

  const handlePostDelete = (postId: string) => {
    fetchPosts()
  }

  return (
    <div className="max-w-md mx-auto">
      <TopBar
        title="Studosos"
        right={
          <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-purple-700 rounded-xl flex items-center justify-center">
            <BookOpen size={16} className="text-white" />
          </div>
        }
      />

      <main>
        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
            <div className="text-5xl mb-4">📚</div>
            <h2 className="text-lg font-semibold text-gray-800 mb-2">No posts yet</h2>
            <p className="text-sm text-gray-500">Be the first to share something with your classmates!</p>
          </div>
        ) : (
          <div>
            {posts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                currentUser={user}
                onLike={handleToggleLike}
                onDelete={handlePostDelete}
                onUpdate={handlePostUpdate}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
