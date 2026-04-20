import { useState, useEffect, useCallback } from "react"
import { Post, Tag } from "@fider/models"
import { postStore } from "@fider/services"

export const usePostStore = () => {
  const [, forceUpdate] = useState({})

  useEffect(() => {
    const unsubscribe = postStore.subscribeToChanges(() => {
      forceUpdate({})
    })
    return unsubscribe
  }, [])

  const getPost = useCallback((postNumber: number): Post | undefined => {
    return postStore.getPost(postNumber)
  }, [])

  const getAllPosts = useCallback((): Post[] => {
    return postStore.getAllPosts()
  }, [])

  const getTags = useCallback((): Tag[] => {
    return postStore.getTags()
  }, [])

  const setPosts = useCallback((posts: Post[]): void => {
    postStore.setPosts(posts)
  }, [])

  const setTags = useCallback((tags: Tag[]): void => {
    postStore.setTags(tags)
  }, [])

  const updatePost = useCallback((postNumber: number, updates: Partial<Post>): void => {
    postStore.updatePost(postNumber, updates)
  }, [])

  const updateVotes = useCallback((postNumber: number, votesCount: number, hasVoted: boolean): void => {
    postStore.updateVotes(postNumber, votesCount, hasVoted)
  }, [])

  const updateCommentsCount = useCallback((postNumber: number, commentsCount: number): void => {
    postStore.updateCommentsCount(postNumber, commentsCount)
  }, [])

  const updateTagsList = useCallback((postNumber: number, tags: string[]): void => {
    postStore.updateTags(postNumber, tags)
  }, [])

  const updateStatus = useCallback((postNumber: number, status: string, response: Post["response"]): void => {
    postStore.updateStatus(postNumber, status, response)
  }, [])

  const setQueryParams = useCallback((params: Partial<ReturnType<typeof postStore.getQueryParams>>): void => {
    postStore.setQueryParams(params)
  }, [])

  const getQueryParams = useCallback((): ReturnType<typeof postStore.getQueryParams> => {
    return postStore.getQueryParams()
  }, [])

  return {
    getPost,
    getAllPosts,
    getTags,
    setPosts,
    setTags,
    updatePost,
    updateVotes,
    updateCommentsCount,
    updateTagsList,
    updateStatus,
    setQueryParams,
    getQueryParams,
  }
}

export const usePostData = (postNumber: number) => {
  const [post, setPost] = useState<Post | undefined>(postStore.getPost(postNumber))

  useEffect(() => {
    const unsubscribe = postStore.subscribeToUpdates((updatedPostNumber, updates) => {
      if (updatedPostNumber === postNumber) {
        setPost((prev) => {
          if (prev) {
            return { ...prev, ...updates }
          }
          const existingPost = postStore.getPost(postNumber)
          if (existingPost) {
            return { ...existingPost, ...updates }
          }
          return undefined
        })
      }
    })
    return unsubscribe
  }, [postNumber])

  return post
}
