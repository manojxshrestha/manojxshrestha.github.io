// Generates poster WebP frames for videos missing one, by seeking into
// the MP4 itself. Run manually when adding a video without a poster:
//   node scripts/generate-video-posters.mjs
// Requires `ffmpeg` on PATH (or FFMPEG_PATH env var).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

const JOBS = [
  { src: 'public/videos/HyperVisuals-16x9.mp4', poster: 'public/img/posters/HyperVisuals-16x9.webp' },
  { src: 'public/videos/lumera-ad-16x9.mp4', poster: 'public/img/posters/lumera-ad-16x9.webp' },
];

for (const job of JOBS) {
  const srcPath = join(root, job.src);
  const outPath = join(root, job.poster);
  if (!existsSync(srcPath)) {
    console.warn(`skip (missing video): ${job.src}`);
    continue;
  }
  mkdirSync(dirname(outPath), { recursive: true });
  try {
    execFileSync(
      ffmpeg,
      ['-y', '-ss', '2', '-i', srcPath, '-frames:v', '1', '-vf', 'scale=960:-2', '-c:v', 'libwebp', '-quality', '82', outPath],
      { stdio: 'pipe' },
    );
    console.log(`ok ${job.poster} (${statSync(outPath).size} bytes)`);
  } catch (err) {
    console.error(`failed ${job.poster}: ${(err.stderr || '').toString().split('\n').slice(-3).join(' | ')}`);
    process.exitCode = 1;
  }
}
