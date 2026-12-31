import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { app } from "@/lib/firebase";

const VIDEO_MIME_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
const VIDEO_EXTENSIONS = [".mp4", ".webm", ".mov"];
const MAX_VIDEO_SIZE_MB = 100;
// Bitrate objetivo para la compresión (~2.5 Mbps ≈ buena calidad 720p/1080p)
const TARGET_BITRATE = 2_500_000;
// Si el video ya pesa menos que esto, no vale la pena recomprimir
const SKIP_COMPRESS_UNDER_MB = 8;

export function isValidVideoFile(file: File): { valid: boolean; error?: string } {
  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
  const validType = VIDEO_MIME_TYPES.includes(file.type) || VIDEO_EXTENSIONS.includes(ext);
  if (!validType) {
    return { valid: false, error: "Formato no válido. Usa MP4, WebM o MOV." };
  }
  if (file.size > MAX_VIDEO_SIZE_MB * 1024 * 1024) {
    return {
      valid: false,
      error: `El video supera ${MAX_VIDEO_SIZE_MB}MB. Comprímelo antes de subirlo (HandBrake, Clipchamp o similar).`,
    };
  }
  return { valid: true };
}

function pickRecorderMime(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return null;
}

/**
 * Recomprime el video en el navegador usando MediaRecorder con bitrate
 * limitado. Devuelve un Blob WebM más liviano, o el archivo original
 * si el navegador no soporta la compresión o el video ya es pequeño.
 */
export async function compressVideo(file: File): Promise<Blob> {
  if (
    file.size < SKIP_COMPRESS_UNDER_MB * 1024 * 1024 ||
    typeof document === "undefined" ||
    !pickRecorderMime()
  ) {
    return file;
  }

  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true; // muted garantiza que play() no sea bloqueado por autoplay
  video.volume = 0; // el audio real se captura por WebAudio más abajo
  video.playsInline = true;
  video.preload = "auto";
  video.src = url;

  let audioCtx: AudioContext | null = null;
  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve();
      video.onerror = () => reject(new Error("No se pudo leer el video"));
      setTimeout(() => reject(new Error("Timeout cargando video")), 15000);
    });

    const capture =
      (video as any).captureStream?.() ||
      (video as any).mozCaptureStream?.();
    if (!capture) return file; // Safari sin soporte → subir original

    // captureStream respeta volume/muted → el audio saldría silencioso.
    // Capturamos el audio por WebAudio (no suena en parlantes) y lo combinamos
    // con el track de video para conservar el sonido en el resultado.
    let stream: MediaStream = capture;
    try {
      const videoTrack = capture.getVideoTracks()[0];
      if (videoTrack) {
        audioCtx = new AudioContext();
        audioCtx.resume().catch(() => {});
        const source = audioCtx.createMediaElementSource(video);
        const dest = audioCtx.createMediaStreamDestination();
        source.connect(dest);
        const audioTracks = dest.stream.getAudioTracks();
        if (audioTracks.length > 0) {
          stream = new MediaStream([videoTrack, ...audioTracks]);
        }
      }
    } catch {
      stream = capture; // sin audio → al menos el video comprime
    }

    const mime = pickRecorderMime()!;
    const recorder = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: TARGET_BITRATE,
    });

    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    const done = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () =>
        resolve(new Blob(chunks, { type: "video/webm" }));
      recorder.onerror = () => reject(new Error("Error grabando"));
      // Guardarraíl: si la compresión tarda más del doble de la duración + margen, abortar
      const durationSec = video.duration || 0;
      setTimeout(
        () => {
          if (recorder.state !== "inactive") {
            try { recorder.stop(); } catch {}
            reject(new Error("Compresión excedió el tiempo"));
          }
        },
        Math.max(60000, (durationSec + 30) * 1000)
      );
    });

    recorder.start(1000);
    await video.play();
    await new Promise<void>((resolve) => {
      video.onended = () => resolve();
    });
    if (recorder.state !== "inactive") recorder.stop();

    const compressed = await done;
    // Si la compresión no redujo el tamaño, mejor subir el original
    return compressed.size < file.size ? compressed : file;
  } catch {
    return file; // cualquier fallo → subir original
  } finally {
    URL.revokeObjectURL(url);
    video.remove();
    audioCtx?.close().catch(() => {});
  }
}

/**
 * Comprime (si aplica) y sube el video a Firebase Storage.
 * @param file Archivo de video
 * @param path Ruta en Storage (ej: 'blogs/{uid}/videos/demo.mp4')
 * @returns URL pública del video
 */
export async function uploadVideoAndGetUrl(file: File, path: string): Promise<string> {
  const validation = isValidVideoFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }
  const blob = await compressVideo(file);
  const storage = getStorage(app);
  const ext = blob.type.includes("webm") ? "webm" : file.name.slice(file.name.lastIndexOf("."));
  const finalPath = path.replace(/\.[^.]+$/, `.${ext}`);
  const storageRef = ref(storage, finalPath);
  await uploadBytes(storageRef, blob);
  const url = await getDownloadURL(storageRef);
  return url;
}
