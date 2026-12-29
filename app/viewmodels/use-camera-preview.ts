import { onBeforeUnmount, onMounted, watch, type Ref } from "vue";

/**
 * Manages a local browser camera preview stream bound to a video element before
 * joining a room, safely releasing late-resolving streams on unmount or toggle.
 */
export function useCameraPreview(
  videoElement: Ref<HTMLVideoElement | null>,
  isCameraEnabled: () => boolean,
): { stopPreviewStream: () => void } {
  let previewStream: MediaStream | null = null;
  let activeRequestToken = 0;
  let isDisposed = false;

  const stopTracks = (stream: MediaStream | null): void => {
    if (!stream) return;
    for (const mediaTrack of stream.getTracks()) mediaTrack.stop();
  };

  const stopPreviewStream = (): void => {
    activeRequestToken += 1;
    stopTracks(previewStream);
    previewStream = null;
    if (videoElement.value) videoElement.value.srcObject = null;
  };

  const syncPreviewStream = async (): Promise<void> => {
    stopPreviewStream();
    if (
      isDisposed ||
      !isCameraEnabled() ||
      typeof navigator === "undefined" ||
      !navigator.mediaDevices
    ) {
      return;
    }
    const requestToken = ++activeRequestToken;
    try {
      const candidateStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      if (isDisposed || requestToken !== activeRequestToken || !isCameraEnabled()) {
        stopTracks(candidateStream);
        return;
      }
      previewStream = candidateStream;
      if (videoElement.value) videoElement.value.srcObject = previewStream;
    } catch {
      previewStream = null;
    }
  };

  watch(isCameraEnabled, () => void syncPreviewStream());
  onMounted(() => void syncPreviewStream());
  onBeforeUnmount(() => {
    isDisposed = true;
    stopPreviewStream();
  });

  return { stopPreviewStream };
}
