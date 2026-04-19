import React, { useState, useEffect } from "react"
import { Post, Tag } from "@fider/models"
import { actions, postStore } from "@fider/services"
import { useFider, usePostData } from "@fider/hooks"
import { TagsSelect } from "@fider/components/common/TagsSelect"

export interface TagsPanelProps {
  onDataChanged?: () => void
  post: Post
  tags: Tag[]
}

export const TagsPanel = (props: TagsPanelProps) => {
  const fider = useFider()
  const canEdit = fider.session.isAuthenticated && fider.session.user.isCollaborator && props.tags.length > 0
  const postData = usePostData(props.post.number)

  const currentTags = postData?.tags ?? props.post.tags
  const [assignedTags, setAssignedTags] = useState<Tag[]>(props.tags.filter((t) => currentTags.indexOf(t.slug) >= 0))

  useEffect(() => {
    setAssignedTags(props.tags.filter((t) => currentTags.indexOf(t.slug) >= 0))
  }, [currentTags, props.tags])

  const assignOrUnassignTag = async (tags: Tag[]) => {
    await Promise.all([
      ...tags.filter((t) => !assignedTags.includes(t)).map((t) => actions.assignTag(t.slug, props.post.number)),
      ...assignedTags.filter((t) => !tags.includes(t)).map((t) => actions.unassignTag(t.slug, props.post.number)),
    ])

    setAssignedTags(tags)
    const newTagSlugs = tags.map((t) => t.slug)
    postStore.updateTags(props.post.number, newTagSlugs)
    props.onDataChanged?.()
  }

  return <TagsSelect tags={props.tags} selected={assignedTags} canEdit={canEdit} selectionChanged={assignOrUnassignTag} asLinks />
}
