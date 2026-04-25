'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getConversationPartners } from '@/services/messages'
import { User } from '@/types'
import Avatar from '@/components/Avatar'
import TopBar from '@/components/TopBar'
import LoadingSpinner from '@/components/LoadingSpinner'

export default function ChatListPage() {
  const { user } = useAuth()
  const [partners, setPartners] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const load = async () => {
      const data = await getConversationPartners(user.id)
      setPartners(data)
      setLoading(false)
    }
    load()
  }, [user])

  if (!user) return null

  return (
    <div className="max-w-md mx-auto">
      <TopBar title="Messages" />

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size={28} />
        </div>
      ) : partners.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
          <div className="w-16 h-16 bg-violet-100 rounded-full flex items-center justify-center mb-4">
            <MessageCircle size={28} className="text-violet-500" />
          </div>
          <h2 className="text-lg font-semibold text-gray-800 mb-2">No messages yet</h2>
          <p className="text-sm text-gray-500">Visit a student&apos;s profile to start a conversation</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {partners.map(partner => (
            <Link
              key={partner.id}
              href={`/chat/${partner.id}`}
              className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
            >
              <Avatar src={partner.avatar_url} name={partner.name} size={50} />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-900">{partner.name}</p>
                <p className="text-xs text-gray-400 truncate">{partner.email}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
