import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type Platform = "youtube" | "tiktok"

const YOUTUBE_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"]
const TIKTOK_HOSTS = ["tiktok.com", "www.tiktok.com", "m.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"]

/** Prefix for TikTok IDs stored in `videoId`, so they never collide with YouTube IDs. */
export const TIKTOK_ID_PREFIX = "tiktok-"

/**
 * Detects which supported platform a URL belongs to, by exact hostname match
 * @returns The platform, or null if the URL is not from a supported site
 */
export function getPlatform(url: string): Platform | null {
  let hostname: string
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null
    hostname = parsed.hostname.toLowerCase()
  } catch {
    return null
  }
  if (YOUTUBE_HOSTS.includes(hostname)) return "youtube"
  if (TIKTOK_HOSTS.includes(hostname)) return "tiktok"
  return null
}

/**
 * Extracts the TikTok video ID from a full TikTok URL
 * (https://www.tiktok.com/@user/video/ID or https://m.tiktok.com/v/ID.html).
 * Share links (vm.tiktok.com / vt.tiktok.com) don't contain the ID, so they return null.
 */
function extractTikTokId(url: string): string | null {
  const match = url.match(/tiktok\.com\/(?:@[\w.-]+\/video|v)\/(\d+)/)
  return match ? `${TIKTOK_ID_PREFIX}${match[1]}` : null
}

/**
 * Extracts a video ID from a YouTube or TikTok URL.
 * YouTube IDs are returned as-is; TikTok IDs are prefixed with "tiktok-".
 * @param url - YouTube or TikTok URL
 * @returns Video ID or null if not found
 */
export function extractVideoId(url: string): string | null {
  if (!url) return null

  if (getPlatform(url) === "tiktok") return extractTikTokId(url)

  // Standard format: https://www.youtube.com/watch?v=VIDEO_ID
  const watchMatch = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/)
  if (watchMatch) return watchMatch[1]

  // Short format: https://youtu.be/VIDEO_ID
  const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/)
  if (shortMatch) return shortMatch[1]

  // YouTube Shorts format: https://www.youtube.com/shorts/VIDEO_ID
  const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/)
  if (shortsMatch) return shortsMatch[1]

  // Embed format: https://www.youtube.com/embed/VIDEO_ID
  const embedMatch = url.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/)
  if (embedMatch) return embedMatch[1]

  // Alternative format: https://youtube.com/v/VIDEO_ID
  const vMatch = url.match(/youtube\.com\/v\/([a-zA-Z0-9_-]{11})/)
  if (vMatch) return vMatch[1]

  return null
}

/**
 * Extracts video ID from yt-dlp JSON output
 * @param videoInfo - Video info object from yt-dlp --dump-json
 * @returns Video ID or null if not found
 */
export function getVideoIdFromYtDlp(videoInfo: any): string | null {
  if (!videoInfo) return null
  return videoInfo.id || null
}

/**
 * Sanitizes a string for use in filenames
 * Removes invalid filename characters
 * @param str - String to sanitize
 * @returns Sanitized string
 */
export function sanitizeFilename(str: string): string {
  // Remove invalid filename characters: /, \, :, *, ?, ", <, >, |
  return str.replace(/[\/\\:*?"<>|]/g, '').trim()
}

/**
 * Generates a download filename with the convention: appname-video name-formatId-videoID.ext
 * @param appName - Application name
 * @param videoTitle - Video title
 * @param formatId - Format ID from yt-dlp --list-formats
 * @param videoId - YouTube video ID
 * @param ext - File extension
 * @returns Generated filename
 */
export function generateDownloadFilename(
  appName: string,
  videoTitle: string,
  formatId: string,
  videoId: string,
  ext: string
): string {
  // Substring video title to 50 characters
  let title = videoTitle.substring(0, 50).trim()
  if (videoTitle.length > 50) {
    // Remove any partial words at the end
    const lastSpace = title.lastIndexOf(' ')
    if (lastSpace > 30) {
      title = title.substring(0, lastSpace)
    }
  }

  // Sanitize title
  title = sanitizeFilename(title)

  // Handle edge cases
  if (!title) title = "Unknown"
  if (!formatId) formatId = "unknown"
  if (!videoId) videoId = "unknown"

  // Remove leading dot from extension if present
  const cleanExt = ext.startsWith('.') ? ext.substring(1) : ext

  // Format: appname-video name-formatId-videoID.ext
  return `${appName}-${title}-${formatId}-${videoId}.${cleanExt}`
}

/**
 * Image hosts that thumbnails may come from. Must stay in sync with
 * `images.remotePatterns` in next.config.mjs.
 */
const THUMBNAIL_HOST_SUFFIXES = ["i.ytimg.com", "img.youtube.com", ".tiktokcdn.com", ".tiktokcdn-us.com", ".tiktokcdn-eu.com"]

/**
 * Checks that a thumbnail URL is HTTPS and on a known YouTube/TikTok image host
 */
export function isAllowedThumbnailUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== "https:") return false
    const host = parsed.hostname.toLowerCase()
    return THUMBNAIL_HOST_SUFFIXES.some((suffix) =>
      suffix.startsWith(".") ? host.endsWith(suffix) : host === suffix
    )
  } catch {
    return false
  }
}
