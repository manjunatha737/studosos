export interface User {
  id: string
  name: string
  email: string
  avatar_url: string | null
  created_at: string
}

export interface Post {
  id: string
  user_id: string
  content: string
  image_url: string | null
  created_at: string
  users?: User
  likes?: Like[]
  comments?: Comment[]
  likes_count?: number
  comments_count?: number
  is_liked?: boolean
}

export interface Like {
  id: string
  user_id: string
  post_id: string
}

export interface Comment {
  id: string
  user_id: string
  post_id: string
  content: string
  created_at: string
  users?: User
}

export interface Follow {
  id: string
  follower_id: string
  following_id: string
}

export interface Message {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  created_at: string
  sender?: User
}

export interface Conversation {
  user: User
  lastMessage: Message | null
}
