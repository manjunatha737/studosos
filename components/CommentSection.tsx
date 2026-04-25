'use client'

import { useState, useEffect } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Trash2, Send } from 'lucide-react'
import { getComments, addComment, deleteComment } from '@/services/comments'
import { Comment, User } from '@/types'
import Avatar from './Avatar'
import LoadingSpinner from './LoadingSpinner'

interface CommentSectionProps {
  postId: string
  currentUser: User
}

export default function CommentSection({ postId, currentUser }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const fetch = async () => {
      const data = await getComments(postId)
      setComments(data)
      setLoading(false)
    }
    fetch()
  }, [postId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim() || submitting) return
    setSubmitting(true)
    const comment = await addComment(currentUser.id, postId, text.trim())
    if (comment) {
      setComments(prev => [...prev, comment])
      setText('')
    }
    setSubmitting(false)
  }

  const handleDelete = async (commentId: string) => {
    const ok = await deleteComment(commentId)
    if (ok) setComments(prev => prev.filter(c => c.id !== commentId))
  }

  return (
    <div className="border-t border-gray-100">
      {loading ? (
        <div className="flex justify-center py-4">
          <LoadingSpinner size={20} />
        </div>
      ) : (
        <div className="px-4 pt-3 pb-2 space-y-3 max-h-64 overflow-y-auto">
          {comments.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-2">No comments yet</p>
          )}
          {comments.map(comment => (
            <div key={comment.id} className="flex gap-2">
              <Avatar src={comment.users?.avatar_url} name={comment.users?.name} size={28} />
              <div className="flex-1 bg-gray-50 rounded-2xl px-3 py-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-gray-800">
                      {comment.users?.name || 'User'}
                    </span>
                    <p className="text-sm text-gray-700 mt-0.5">{comment.content}</p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                    </p>
                  </div>
                  {comment.user_id === currentUser.id && (
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="text-gray-300 hover:text-red-400 transition-colors flex-shrink-0 mt-0.5"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2 px-4 py-3 border-t border-gray-100">
        <Avatar src={currentUser.avatar_url} name={currentUser.name} size={32} />
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-300"
          />
          <button
            type="submit"
            disabled={!text.trim() || submitting}
            className="p-2 text-violet-600 disabled:text-gray-300 transition-colors"
          >
            {submitting ? <LoadingSpinner size={18} /> : <Send size={18} />}
          </button>
        </div>
      </form>
    </div>
  )
}
