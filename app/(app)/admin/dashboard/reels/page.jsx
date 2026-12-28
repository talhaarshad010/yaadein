"use client";

import SocialFeedEditor, { normalizeIgUrl, getIgEmbedUrl } from "../site-content/SocialFeedEditor";

export { normalizeIgUrl, getIgEmbedUrl };

export default function AdminReelsPage() {
  return <SocialFeedEditor embedded={false} />;
}
