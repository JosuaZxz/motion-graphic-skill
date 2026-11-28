import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
let entry = "src/index.ts";
let compId = process.env.COMP_ID || "MainShort";
let outFile = "out/video_raw.mp4";
let scale = 1;
let concurrency = 4;
let shutterSamples = 1;
let audioFile = "";

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--entry" && args[i + 1]) entry = args[++i];
  else if (a === "--comp" && args[i + 1]) compId = args[++i];
  else if (a === "--out" && args[i + 1]) outFile = args[++i];
  else if (a === "--scale" && args[i + 1]) scale = Number(args[++i]) || 1;
  else if (a === "--concurrency" && args[i + 1]) concurrency = Math.max(1, Number(args[++i]) || 2);
  else if (a === "--shutter-samples" && args[i + 1]) shutterSamples = Math.max(1, Math.min(8, Number(args[++i]) || 1));
  else if (a === "--audio" && args[i + 1]) audioFile = args[++i];
}

const outputLocation = path.resolve(outFile);
mkdirSync(path.dirname(outputLocation), { recursive: true });

function muxAudioTrack(videoIn, wavIn, finalOut) {
  const mux = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-v",
      "error",
      "-i",
      videoIn,
      "-i",
      path.resolve(wavIn),
      "-map",
      "0:v",
      "-map",
      "1:a",
      "-c:v",
      "copy",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-ar",
      "48000",
      "-shortest",
      "-movflags",
      "+faststart",
      finalOut,
    ],
    { stdio: "inherit" },
  );
  if (mux.status !== 0) {
    throw new Error(`ffmpeg audio mux failed with status ${mux.status}`);
  }
}

console.log(`Bundling ${compId} from ${entry}...`);
const t0 = Date.now();
const serveUrl = await bundle({
  entryPoint: path.resolve(entry),
  webpackOverride: (cfg) => cfg,
});

const composition = await selectComposition({
  serveUrl,
  id: compId,
});

console.log(
  `Rendering ${composition.id}: ${composition.width}x${composition.height} @ ${composition.fps}fps, ${composition.durationInFrames} frames, shutterSamples=${shutterSamples}`,
);

if (shutterSamples <= 1) {
  let lastLoggedPct = -5;
  const rawVideoPath = audioFile
    ? path.join(path.dirname(outputLocation), `_noaudio_${Date.now()}.mp4`)
    : outputLocation;
  try {
    await renderMedia({
      composition,
      serveUrl,
      codec: "h264",
      crf: 14,
      scale,
      pixelFormat: "yuv420p",
      outputLocation: rawVideoPath,
      overwrite: true,
      muted: true,
      concurrency,
      chromiumOptions: { gl: "angle" },
      onProgress: ({ progress, renderedFrames, encodedFrames }) => {
        const pct = Math.floor(progress * 100);
        if (pct >= lastLoggedPct + 5 || pct === 100) {
          lastLoggedPct = pct;
          const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
          console.log(
            `[${elapsed}s] ${pct}% (rendered=${renderedFrames}/${composition.durationInFrames}, encoded=${encodedFrames})`,
          );
        }
      },
    });
    if (audioFile) {
      muxAudioTrack(rawVideoPath, audioFile, outputLocation);
    }
  } finally {
    if (audioFile) {
      rmSync(rawVideoPath, { force: true });
    }
  }
} else {
  // Optical 180-deg cinema shutter blur via sub-frame supersampling + FFmpeg tmix averaging
  const total = composition.durationInFrames;
  const subDir = path.join(path.dirname(outputLocation), `_subframes_${Date.now()}`);
  mkdirSync(subDir, { recursive: true });
  const shutterAngle = 0.5; // 180-deg shutter
  let browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
  const jobs = [];
  let idx = 0;
  for (let f = 0; f < total; f++) {
    for (let s = 0; s < shutterSamples; s++) {
      const subOffset = ((s / Math.max(1, shutterSamples - 1)) - 0.5) * shutterAngle;
      const subPath = path.join(subDir, `s_${String(idx++).padStart(6, "0")}.jpg`);
      jobs.push({ f, subOffset, subPath });
    }
  }
  try {
    const batch = Math.max(1, concurrency);
    let sinceRecycle = 0;
    for (let i = 0; i < jobs.length; i += batch) {
      if (sinceRecycle >= 360) {
        await browser.close({ silent: true });
        browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
        sinceRecycle = 0;
      }
      const slice = jobs.slice(i, i + batch);
      sinceRecycle += slice.length;
      await Promise.all(
        slice.map((j) =>
          renderStill({
            composition,
            serveUrl,
            puppeteerInstance: browser,
            frame: j.f,
            inputProps: { subFrameOffset: j.subOffset },
            output: j.subPath,
            imageFormat: "jpeg",
            jpegQuality: 95,
            scale,
          }),
        ),
      );
      const doneFrames = Math.min(total, Math.floor((i + slice.length) / shutterSamples));
      if (i + slice.length === jobs.length || (i % (batch * 8) === 0 && doneFrames > 0)) {
        console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s] Subframes ${doneFrames}/${total}`);
      }
    }
    const rawNoAudio = audioFile ? path.join(subDir, "merged_noaudio.mp4") : outputLocation;
    const vf = `tmix=frames=${shutterSamples},select='eq(mod(n\\,${shutterSamples})\\,${shutterSamples - 1})',setpts=N/${composition.fps}/TB`;
    const ffArgs = [
      "-y",
      "-v", "error",
      "-framerate", String(composition.fps * shutterSamples),
      "-i", path.join(subDir, "s_%06d.jpg"),
      "-vf", vf,
      "-r", String(composition.fps),
      "-c:v", "libx264",
      "-crf", "14",
      "-preset", "slow",
      "-pix_fmt", "yuv420p",
      "-movflags", "+faststart",
      rawNoAudio,
    ];
    const r = spawnSync("ffmpeg", ffArgs, { stdio: "inherit" });
    if (r.status !== 0) throw new Error(`ffmpeg tmix failed with status ${r.status}`);
    if (audioFile) {
      muxAudioTrack(rawNoAudio, audioFile, outputLocation);
    }
  } finally {
    await browser.close({ silent: false });
    rmSync(subDir, { recursive: true, force: true });
  }
}

console.log(`Done -> ${outputLocation} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
