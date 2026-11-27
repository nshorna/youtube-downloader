import { z } from "zod"
import { getPlatform } from "@/lib/utils"

const TIKTOK_PATTERNS = [
  /tiktok\.com\/@[\w.-]+\/video\/\d+/, // https://www.tiktok.com/@user/video/ID
  /m\.tiktok\.com\/v\/\d+/, // https://m.tiktok.com/v/ID.html
  /^https?:\/\/(vm|vt)\.tiktok\.com\/[\w-]+\/?/, // share links: https://vm.tiktok.com/CODE/
  /tiktok\.com\/t\/[\w-]+\/?/, // share links: https://www.tiktok.com/t/CODE/
]

/**
 * Video URL validation schema using Zod
 * Supported YouTube formats:
 * - Standard: https://www.youtube.com/watch?v=VIDEO_ID
 * - Short: https://youtu.be/VIDEO_ID
 * - Shorts: https://www.youtube.com/shorts/VIDEO_ID
 * - Embed: https://www.youtube.com/embed/VIDEO_ID
 * - Alternative: https://youtube.com/v/VIDEO_ID
 * Supported TikTok formats:
 * - Video page: https://www.tiktok.com/@user/video/VIDEO_ID
 * - Mobile: https://m.tiktok.com/v/VIDEO_ID.html
 * - Share links: https://vm.tiktok.com/CODE/, https://vt.tiktok.com/CODE/, https://www.tiktok.com/t/CODE/
 */
export const videoUrlSchema = z
  .string()
  .trim()
  .url("Invalid URL format")
  .refine(
    (url) => {
      const platform = getPlatform(url)
      // Any YouTube URL is accepted (watch, youtu.be, shorts, embed, live, ...); yt-dlp resolves it
      if (platform === "youtube") return true
      if (platform === "tiktok") return TIKTOK_PATTERNS.some((pattern) => pattern.test(url))
      return false
    },
    {
      message: "URL must be a valid YouTube or TikTok video URL",
    }
  )

/**
 * Schema for API request body containing a video URL
 */
export const videoUrlRequestSchema = z.object({
  url: videoUrlSchema,
})

/**
 * Schema for download API request body
 */
export const downloadRequestSchema = z.object({
  url: videoUrlSchema,
  formatId: z.string().min(1, "Format ID is required"),
})
