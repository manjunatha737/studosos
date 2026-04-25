import { createClient } from '@/lib/supabase/client'

export async function toggleLike(userId: string, postId: string, isLiked: boolean): Promise<boolean> {
  const supabase = createClient()

  if (isLiked) {
    const { error } = await supabase
      .from('likes')
      .delete()
      .eq('user_id', userId)
      .eq('post_id', postId)
    if (error) {
      console.error('unlike error:', error)
      return false
    }
  } else {
    const { error } = await supabase
      .from('likes')
      .insert({ user_id: userId, post_id: postId })
    if (error) {
      console.error('like error:', error)
      return false
    }
  }
  return true
}

export async function getLikesCount(postId: string): Promise<number> {
  const supabase = createClient()
  const { count, error } = await supabase
    .from('likes')
    .select('*', { count: 'exact', head: true })
    .eq('post_id', postId)
  if (error) return 0
  return count || 0
}
