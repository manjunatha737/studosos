'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { ImagePlus, X, Send } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { createPost } from '@/services/posts'
import Avatar from '@/components/Avatar'
import TopBar from '@/components/TopBar'
import LoadingSpinner from '@/components/LoadingSpinner'

export default function CreatePostPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [content, setContent] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    const url = URL.createObjectURL(file)
    setImagePreview(url)
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim() || !user || submitting) return
    setSubmitting(true)
    const post = await createPost(user.id, content.trim(), imageFile || undefined)
    setSubmitting(false)
    if (post) {
      router.push('/')
    }
  }

  if (!user) return null

  return (
    <div className="max-w-md mx-auto">
      <TopBar title="New Post" />

      <main className="px-4 pt-4">
        <form onSubmit={handleSubmit}>
          <div className="flex gap-3">
            <Avatar src={user.avatar_url} name={user.name} size={44} />
            <div className="flex-1">
              <p className="font-semibold text-sm text-gray-900 mb-2">{user.name}</p>
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="What's on your mind?"
                className="w-full text-gray-800 placeholder-gray-400 text-sm leading-relaxed resize-none outline-none bg-transparent min-h-[120px]"
                autoFocus
                maxLength={1000}
              />
            </div>
          </div>

          {imagePreview && (
            <div className="relative mt-4 rounded-2xl overflow-hidden">
              <Image
                src={imagePreview}
                alt="Preview"
                width={400}
                height={300}
                className="w-full object-cover max-h-80"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1.5 hover:bg-black/80"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-2 text-sm text-violet-600 font-medium hover:text-violet-700 transition-colors"
              >
                <ImagePlus size={20} />
                <span>Photo</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageSelect}
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400">{content.length}/1000</span>
              <button
                type="submit"
                disabled={!content.trim() || submitting}
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-200 text-white disabled:text-gray-400 font-semibold px-5 py-2.5 rounded-full text-sm transition-colors"
              >
                {submitting ? <LoadingSpinner size={16} /> : <Send size={16} />}
                {submitting ? 'Posting...' : 'Post'}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  )
}
