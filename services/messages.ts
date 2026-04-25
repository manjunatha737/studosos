import { createClient } from '@/lib/supabase/client'
import { Message, User } from '@/types'

export async function getMessages(userId1: string, userId2: string): Promise<Message[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('messages')
    .select(`*, sender:users!messages_sender_id_fkey(*)`)
    .or(
      `and(sender_id.eq.${userId1},receiver_id.eq.${userId2}),and(sender_id.eq.${userId2},receiver_id.eq.${userId1})`
    )
    .order('created_at', { ascending: true })
  if (error) {
    console.error('getMessages error:', error)
    return []
  }
  return data || []
}

export async function sendMessage(
  senderId: string,
  receiverId: string,
  content: string
): Promise<Message | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('messages')
    .insert({ sender_id: senderId, receiver_id: receiverId, content })
    .select(`*, sender:users!messages_sender_id_fkey(*)`)
    .single()
  if (error) {
    console.error('sendMessage error:', error)
    return null
  }
  return data
}

export async function getConversationPartners(userId: string): Promise<User[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('messages')
    .select(`sender_id, receiver_id`)
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order('created_at', { ascending: false })

  if (error) return []

  const partnerIds = new Set<string>()
  ;(data || []).forEach(msg => {
    const partnerId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id
    partnerIds.add(partnerId)
  })

  if (partnerIds.size === 0) return []

  const { data: users, error: usersError } = await supabase
    .from('users')
    .select('*')
    .in('id', Array.from(partnerIds))

  if (usersError) return []
  return users || []
}
