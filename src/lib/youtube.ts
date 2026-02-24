import { google } from "googleapis";

const youtube = google.youtube({
  version: "v3",
  auth: process.env.YOUTUBE_API_KEY!,
});

export async function searchYouTube(
  query: string
): Promise<{ videoId: string; title: string } | null> {
  try {
    const response = await youtube.search.list({
      part: ["snippet"],
      maxResults: 1,
      type: ["video"],
      q: query,
    });

    const items = response.data.items;
    if (!items || items.length === 0) {
      return null;
    }

    const item = items[0];
    const videoId = item.id?.videoId;
    const title = item.snippet?.title;

    if (!videoId || !title) {
      return null;
    }

    return { videoId, title };
  } catch (error) {
    console.error("YouTube search failed for query:", query, error);
    return null;
  }
}
