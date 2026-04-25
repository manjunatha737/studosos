import { createClient } from '@/lib/supabase/client'
import { Comment } from '@/types'

export async function getComments(postId: string): Promise<Comment[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('comments')
    .select(`*, users(*)`)
    .eq('post_id', postId)
    .order('created_at', { ascending: true })
  if (error) {
    console.error('getComments error:', error)
    return []
  }
  return data || []
}

export async function addComment(
  userId: string,
  postId: string,
  content: string
): Promise<Comment | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('comments')
    .insert({ user_id: userId, post_id: postId, content })
    .select(`*, users(*)`)
    .single()
  if (error) {
    console.error('addComment error:', error)
    return null
  }
  return data
}

export async function deleteComment(commentId: string): Promise<boolean> {
  const supabase = createClient()
  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('id', commentId)
  if (error) {
    console.error('deleteComment error:', error)
    return false
  }
  return true
}
