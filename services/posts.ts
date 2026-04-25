import { createClient } from '@/lib/supabase/client'
import { Post } from '@/types'

export async function getPosts(currentUserId: string): Promise<Post[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('posts')
    .select(`
      *,
      users(*),
      likes(id, user_id),
      comments(id)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('getPosts error:', error)
    return []
  }

  return (data || []).map(post => ({
    ...post,
    likes_count: post.likes?.length || 0,
    comments_count: post.comments?.length || 0,
    is_liked: post.likes?.some((l: { user_id: string }) => l.user_id === currentUserId) || false,
  }))
}

export async function getUserPosts(userId: string, currentUserId: string): Promise<Post[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('posts')
    .select(`
      *,
      users(*),
      likes(id, user_id),
      comments(id)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('getUserPosts error:', error)
    return []
  }

  return (data || []).map(post => ({
    ...post,
    likes_count: post.likes?.length || 0,
    comments_count: post.comments?.length || 0,
    is_liked: post.likes?.some((l: { user_id: string }) => l.user_id === currentUserId) || false,
  }))
}

export async function getPost(postId: string, currentUserId: string): Promise<Post | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('posts')
    .select(`
      *,
      users(*),
      likes(id, user_id),
      comments(id)
    `)
    .eq('id', postId)
    .single()

  if (error) return null

  return {
    ...data,
    likes_count: data.likes?.length || 0,
    comments_count: data.comments?.length || 0,
    is_liked: data.likes?.some((l: { user_id: string }) => l.user_id === currentUserId) || false,
  }
}

export async function createPost(
  userId: string,
  content: string,
  imageFile?: File
): Promise<Post | null> {
  const supabase = createClient()
  let image_url: string | null = null

  if (imageFile) {
    const ext = imageFile.name.split('.').pop()
    const path = `posts/${userId}/${Date.now()}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('public-assets')
      .upload(path, imageFile)
    if (!uploadError) {
      const { data } = supabase.storage.from('public-assets').getPublicUrl(path)
      image_url = data.publicUrl
    }
  }

  const { data, error } = await supabase
    .from('posts')
    .insert({ user_id: userId, content, image_url })
    .select(`*, users(*)`)
    .single()

  if (error) {
    console.error('createPost error:', error)
    return null
  }
  return { ...data, likes_count: 0, comments_count: 0, is_liked: false }
}

export async function updatePost(
  postId: string,
  content: string
): Promise<Post | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('posts')
    .update({ content })
    .eq('id', postId)
    .select(`*, users(*)`)
    .single()
  if (error) {
    console.error('updatePost error:', error)
    return null
  }
  return data
}

export async function deletePost(postId: string): Promise<boolean> {
  const supabase = createClient()
  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId)
  if (error) {
    console.error('deletePost error:', error)
    return false
  }
  return true
}
