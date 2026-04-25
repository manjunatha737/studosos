import { createClient } from '@/lib/supabase/client'
import { User } from '@/types'

export async function getUser(userId: string): Promise<User | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) return null
  return data
}

export async function getCurrentUser(): Promise<User | null> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  return getUser(user.id)
}

export async function upsertUser(user: Partial<User> & { id: string; email: string }): Promise<User | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('users')
    .upsert({
      id: user.id,
      email: user.email,
      name: user.name || user.email.split('@')[0],
      avatar_url: user.avatar_url || null,
    }, { onConflict: 'id' })
    .select()
    .single()
  if (error) {
    console.error('upsertUser error:', error)
    return null
  }
  return data
}

export async function updateUserProfile(
  userId: string,
  updates: { name?: string; avatar_url?: string }
): Promise<User | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()
  if (error) {
    console.error('updateUserProfile error:', error)
    return null
  }
  return data
}

export async function uploadAvatar(userId: string, file: File): Promise<string | null> {
  const supabase = createClient()
  const ext = file.name.split('.').pop()
  const path = `avatars/${userId}.${ext}`
  const { error } = await supabase.storage
    .from('public-assets')
    .upload(path, file, { upsert: true })
  if (error) {
    console.error('uploadAvatar error:', error)
    return null
  }
  const { data } = supabase.storage.from('public-assets').getPublicUrl(path)
  return data.publicUrl
}

export async function searchUsers(query: string, currentUserId: string): Promise<User[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .ilike('name', `%${query}%`)
    .neq('id', currentUserId)
    .limit(20)
  if (error) return []
  return data || []
}
