import { Post, Tag } from "@fider/models"

type PostUpdateCallback = (postNumber: number, updates: Partial<Post>) => void
type PostStoreCallback = () => void

interface PostStoreData {
  posts: Map<number, Post>
  tags: Tag[]
}

class PostStore {
  private data: PostStoreData = {
    posts: new Map(),
    tags: [],
  }

  private updateListeners: Set<PostUpdateCallback> = new Set()
  private changeListeners: Set<PostStoreCallback> = new Set()

  private queryParams: {
    tags: string[]
    statuses: string[]
    myVotes: boolean
    myPosts: boolean
    noTags: boolean
    query: string
    view: string
    limit: number | undefined
  } = {
    tags: [],
    statuses: [],
    myVotes: false,
    myPosts: false,
    noTags: false,
    query: "",
    view: "trending",
    limit: undefined,
  }

  setQueryParams(params: Partial<typeof this.queryParams>): void {
    this.queryParams = { ...this.queryParams, ...params }
  }

  getQueryParams(): typeof this.queryParams {
    return { ...this.queryParams }
  }

  setTags(tags: Tag[]): void {
    this.data.tags = tags
    this.notifyChange()
  }

  getTags(): Tag[] {
    return [...this.data.tags]
  }

  setPosts(posts: Post[]): void {
    posts.forEach((post) => {
      this.data.posts.set(post.number, post)
    })
    this.notifyChange()
  }

  getPost(postNumber: number): Post | undefined {
    return this.data.posts.get(postNumber)
  }

  getAllPosts(): Post[] {
    return Array.from(this.data.posts.values())
  }

  updatePost(postNumber: number, updates: Partial<Post>): void {
    const existingPost = this.data.posts.get(postNumber)
    if (existingPost) {
      const updatedPost = { ...existingPost, ...updates }
      this.data.posts.set(postNumber, updatedPost)
      this.notifyUpdate(postNumber, updates)
      this.notifyChange()
    } else {
      this.notifyUpdate(postNumber, updates)
      this.notifyChange()
    }
  }

  updateVotes(postNumber: number, votesCount: number, hasVoted: boolean): void {
    this.updatePost(postNumber, { votesCount, hasVoted })
  }

  updateCommentsCount(postNumber: number, commentsCount: number): void {
    this.updatePost(postNumber, { commentsCount })
  }

  updateTags(postNumber: number, tags: string[]): void {
    this.updatePost(postNumber, { tags })
  }

  updateStatus(postNumber: number, status: string, response: Post["response"]): void {
    this.updatePost(postNumber, { status, response })
  }

  subscribeToUpdates(callback: PostUpdateCallback): () => void {
    this.updateListeners.add(callback)
    return () => {
      this.updateListeners.delete(callback)
    }
  }

  subscribeToChanges(callback: PostStoreCallback): () => void {
    this.changeListeners.add(callback)
    return () => {
      this.changeListeners.delete(callback)
    }
  }

  private notifyUpdate(postNumber: number, updates: Partial<Post>): void {
    this.updateListeners.forEach((callback) => {
      try {
        callback(postNumber, updates)
      } catch (e) {
        console.error("Error in post update callback:", e)
      }
    })
  }

  private notifyChange(): void {
    this.changeListeners.forEach((callback) => {
      try {
        callback()
      } catch (e) {
        console.error("Error in post change callback:", e)
      }
    })
  }
}

export const postStore = new PostStore()
