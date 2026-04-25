'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { Heart, MessageCircle, Share2, MoreHorizontal, Pencil, Trash2, X, Check } from 'lucide-react'
import { Post, User } from '@/types'
import { updatePost, deletePost } from '@/services/posts'
import Avatar from './Avatar'
import CommentSection from './CommentSection'

interface PostCardProps {
  post: Post
  currentUser: User
  onLike: (postId: string, isLiked: boolean) => void
  onDelete?: (postId: string) => void
  onUpdate?: (postId: string, content: string) => void
}

export default function PostCard({ post, currentUser, onLike, onDelete, onUpdate }: PostCardProps) {
  const [showComments, setShowComments] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editContent, setEditContent] = useState(post.content)
  const [saving, setSaving] = useState(false)
  const isOwner = post.user_id === currentUser.id

  const handleShare = () => {
    const url = `${window.location.origin}/post/${post.id}`
    navigator.clipboard.writeText(url)
    alert('Post link copied!')
  }

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return
    const ok = await deletePost(post.id)
    if (ok) onDelete?.(post.id)
    setShowMenu(false)
  }

  const handleEdit = async () => {
    if (!editContent.trim() || saving) return
    setSaving(true)
    const updated = await updatePost(post.id, editContent.trim())
    if (updated) {
      onUpdate?.(post.id, editContent.trim())
    }
    setSaving(false)
    setEditing(false)
  }

  return (
    <article className="bg-white border-b border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <Link href={`/profile/${post.user_id}`} className="flex items-center gap-3">
          <Avatar src={post.users?.avatar_url} name={post.users?.name} size={40} />
          <div>
            <p className="font-semibold text-sm text-gray-900">{post.users?.name || 'User'}</p>
            <p className="text-xs text-gray-400">
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </p>
          </div>
        </Link>

        {isOwner && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400"
            >
              <MoreHorizontal size={20} />
            </button>
            {showMenu && (
              <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-xl shadow-lg z-10 min-w-[140px] overflow-hidden">
                <button
                  onClick={() => { setEditing(true); setShowMenu(false) }}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        {editing ? (
          <div className="flex gap-2">
            <textarea
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              className="flex-1 border border-gray-200 rounded-xl p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-300"
              rows={3}
              autoFocus
            />
            <div className="flex flex-col gap-1">
              <button onClick={handleEdit} disabled={saving} className="p-1.5 text-green-500 hover:text-green-600">
                <Check size={18} />
              </button>
              <button onClick={() => { setEditing(false); setEditContent(post.content) }} className="p-1.5 text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-800 leading-relaxed">{post.content}</p>
        )}
      </div>

      {/* Image */}
      {post.image_url && (
        <div className="relative w-full aspect-square bg-gray-100">
          <Image
            src={post.image_url}
            alt="Post image"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 500px"
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 px-4 py-3">
        <button
          onClick={() => onLike(post.id, post.is_liked || false)}
          className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
            post.is_liked ? 'text-red-500' : 'text-gray-500 hover:text-red-400'
          }`}
        >
          <Heart
            size={20}
            fill={post.is_liked ? 'currentColor' : 'none'}
            className="transition-transform active:scale-125"
          />
          <span>{post.likes_count || 0}</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-violet-500 transition-colors"
        >
          <MessageCircle size={20} />
          <span>{post.comments_count || 0}</span>
        </button>

        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-violet-500 transition-colors ml-auto"
        >
          <Share2 size={18} />
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <CommentSection postId={post.id} currentUser={currentUser} />
      )}
    </article>
  )
}
