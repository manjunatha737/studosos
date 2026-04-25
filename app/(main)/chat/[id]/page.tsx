'use client'

import { useState, use, useEffect } from 'react'
import { ArrowLeft, Send } from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { useAuth } from '@/hooks/useAuth'
import { useMessages } from '@/hooks/useMessages'
import { getUser } from '@/services/users'
import { User } from '@/types'
import Avatar from '@/components/Avatar'
import LoadingSpinner from '@/components/LoadingSpinner'

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: partnerId } = use(params)
  const { user } = useAuth()
  const [partner, setPartner] = useState<User | null>(null)
  const [text, setText] = useState('')

  useEffect(() => {
    getUser(partnerId).then(setPartner)
  }, [partnerId])

  const { messages, loading, sending, sendMessage, bottomRef } = useMessages(
    user?.id || '',
    partnerId
  )

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    await sendMessage(text)
    setText('')
  }

  if (!user) return null

  return (
    <div className="max-w-md mx-auto flex flex-col h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 flex items-center gap-3 px-4 h-14">
        <Link href="/chat" className="text-gray-500 hover:text-gray-700">
          <ArrowLeft size={22} />
        </Link>
        {partner ? (
          <>
            <Avatar src={partner.avatar_url} name={partner.name} size={34} />
            <div>
              <p className="font-semibold text-sm text-gray-900">{partner.name}</p>
            </div>
          </>
        ) : (
          <LoadingSpinner size={20} />
        )}
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 pb-2 space-y-3">
        {loading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner size={24} />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <p className="text-sm text-gray-400">Send a message to start the conversation</p>
          </div>
        ) : (
          messages.map(msg => {
            const isMe = msg.sender_id === user.id
            return (
              <div key={msg.id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                {!isMe && (
                  <Avatar
                    src={msg.sender?.avatar_url}
                    name={msg.sender?.name}
                    size={28}
                    className="flex-shrink-0 self-end"
                  />
                )}
                <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-0.5`}>
                  <div
                    className={`px-4 py-2.5 rounded-2xl text-sm ${
                      isMe
                        ? 'bg-violet-600 text-white rounded-br-md'
                        : 'bg-gray-100 text-gray-800 rounded-bl-md'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <p className="text-[10px] text-gray-400 px-1">
                    {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                  </p>
                </div>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="sticky bottom-0 bg-white border-t border-gray-100 flex gap-2 px-4 py-3 pb-safe"
      >
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Message..."
          className="flex-1 bg-gray-100 rounded-full px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-300"
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="w-10 h-10 flex items-center justify-center bg-violet-600 hover:bg-violet-700 disabled:bg-gray-200 text-white disabled:text-gray-400 rounded-full transition-colors flex-shrink-0"
        >
          {sending ? <LoadingSpinner size={16} /> : <Send size={16} />}
        </button>
      </form>
    </div>
  )
}
