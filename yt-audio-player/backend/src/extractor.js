import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const VIDEO_ID_PATTERN = /^[\w-]{11}$/;

/**
 * Resolves a YouTube video ID to a direct, short-lived audio stream URL
 * by shelling out to yt-dlp. The ID is validated against YouTube's fixed
 * 11-character ID format before being passed to the subprocess.
 */
export async function resolveAudioStreamUrl(videoId) {
  if (!VIDEO_ID_PATTERN.test(videoId)) {
    throw new Error('Invalid video ID');
  }

  const { stdout } = await execFileAsync('yt-dlp', [
    '-f', 'bestaudio',
    '-g',
    '--no-playlist',
    `https://www.youtube.com/watch?v=${videoId}`,
  ]);

  const url = stdout.trim().split('\n')[0];
  if (!url) {
    throw new Error('yt-dlp returned no stream URL');
  }
  return url;
}
