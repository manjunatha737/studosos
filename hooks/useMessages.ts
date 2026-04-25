'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getMessages, sendMessage as sendMsg } from '@/services/messages'
import { Message } from '@/types'

export function useMessages(currentUserId: string, partnerId: string) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const fetchMessages = useCallback(async () => {
    const data = await getMessages(currentUserId, partnerId)
    setMessages(data)
    setLoading(false)
  }, [currentUserId, partnerId])

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const supabase = createClient()
    const channelName = [currentUserId, partnerId].sort().join('-')

    const channel = supabase
      .channel(`chat-${channelName}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `receiver_id=eq.${currentUserId}`,
        },
        async (payload) => {
          if (payload.new.sender_id === partnerId) {
            const supabaseClient = createClient()
            const { data } = await supabaseClient
              .from('messages')
              .select(`*, sender:users!messages_sender_id_fkey(*)`)
              .eq('id', payload.new.id)
              .single()
            if (data) {
              setMessages(prev => [...prev, data])
            }
          }
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [currentUserId, partnerId])

  const sendMessage = async (content: string) => {
    if (!content.trim() || sending) return
    setSending(true)
    const msg = await sendMsg(currentUserId, partnerId, content.trim())
    if (msg) {
      setMessages(prev => [...prev, msg])
    }
    setSending(false)
  }

  return { messages, loading, sending, sendMessage, bottomRef }
}
