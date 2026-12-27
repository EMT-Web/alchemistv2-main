// Static blog page. Content lives in data/localBlogPosts.ts (source: content/blog-drafts/).
import { getLocalBlogPost } from '../../data/localBlogPosts'
import StaticBlogPost from '../../components/StaticBlogPost'

const post = getLocalBlogPost("tipping-in-morocco-guide")!

export default function Page() {
  return <StaticBlogPost post={post} />
}
