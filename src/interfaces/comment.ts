export interface ProviderComment {
  id: number
  parentId: number
  depth: number
  authorName: string
  authorAvatar?: string | null
  isProvider: boolean
  content: string
  createdAt: string
  replies: ProviderComment[]
  pending?: boolean
}

export interface ProviderCommentsPayload {
  providerId: number
  providerSlug: string
  totalCount: number
  maxDepth: number
  comments: ProviderComment[]
}
