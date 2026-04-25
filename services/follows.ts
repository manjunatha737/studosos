import { createClient } from '@/lib/supabase/client'
import { User } from '@/types'

export async function followUser(followerId: string, followingId: string): Promise<boolean> {
  const supabase = createClient()
  const { error } = await supabase
    .from('follows')
    .insert({ follower_id: followerId, following_id: followingId })
  if (error) {
    console.error('followUser error:', error)
    return false
  }
  return true
}

export async function unfollowUser(followerId: string, followingId: string): Promise<boolean> {
  const supabase = createClient()
  const { error } = await supabase
    .from('follows')
    .delete()
    .eq('follower_id', followerId)
    .eq('following_id', followingId)
  if (error) {
    console.error('unfollowUser error:', error)
    return false
  }
  return true
}

export async function isFollowing(followerId: string, followingId: string): Promise<boolean> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', followerId)
    .eq('following_id', followingId)
    .maybeSingle()
  if (error) return false
  return !!data
}

export async function getFollowers(userId: string): Promise<User[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('follows')
    .select(`follower_id, users!follows_follower_id_fkey(*)`)
    .eq('following_id', userId)
  if (error) {
    console.error('getFollowers error:', error)
    return []
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data || []).map((f: any) => (Array.isArray(f.users) ? f.users[0] : f.users)).filter(Boolean) as User[]
}

export async function getFollowing(userId: string): Promise<User[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('follows')
    .select(`following_id, users!follows_following_id_fkey(*)`)
    .eq('follower_id', userId)
  if (error) {
    console.error('getFollowing error:', error)
    return []
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data || []).map((f: any) => (Array.isArray(f.users) ? f.users[0] : f.users)).filter(Boolean) as User[]
}
