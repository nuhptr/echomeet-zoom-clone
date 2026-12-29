import type { MeetingRecord } from "@models/meeting";
import type { RoomParticipantState } from "@models/video-client";

let activeRecorder: MediaRecorder | null = null;
let ownedTracks: MediaStreamTrack[] = [];
let recordedChunks: Blob[] = [];
let recordedMimeType = "video/webm";

function releaseOwnedTracks(): void {
  for (const track of ownedTracks) track.stop();
  ownedTracks = [];
}

function selectMimeType(hasVideo: boolean, hasAudio: boolean): string | undefined {
  const candidates =
    hasVideo && hasAudio
      ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
      : hasVideo
        ? ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
        : ["audio/webm;codecs=opus", "audio/webm"];
  return candidates.find((candidate) => MediaRecorder.isTypeSupported(candidate));
}

async function buildRecordingStream(participants: RoomParticipantState[]): Promise<MediaStream> {
  const tracks: MediaStreamTrack[] = [];
  const localParticipant = participants.find((item) => item.isLocal) ?? participants[0];

  if (localParticipant?.videoStream) {
    for (const videoTrack of localParticipant.videoStream.getVideoTracks()) {
      const clonedVideo = videoTrack.clone();
      tracks.push(clonedVideo);
      ownedTracks.push(clonedVideo);
    }
  }
  for (const participant of participants) {
    if (participant.audioStream) {
      for (const audioTrack of participant.audioStream.getAudioTracks()) {
        const clonedAudio = audioTrack.clone();
        tracks.push(clonedAudio);
        ownedTracks.push(clonedAudio);
      }
    }
  }

  if (
    localParticipant?.isMicrophoneEnabled &&
    typeof navigator !== "undefined" &&
    navigator.mediaDevices
  ) {
    try {
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      for (const micTrack of micStream.getAudioTracks()) {
        tracks.push(micTrack);
        ownedTracks.push(micTrack);
      }
    } catch {
      // Continue with available video or remote audio tracks when mic capture is unavailable.
    }
  }

  if (tracks.length === 0) {
    throw new Error("Turn on your microphone or camera before starting a recording.");
  }
  return new MediaStream(tracks);
}

function createMediaRecorder(stream: MediaStream, mimeType: string | undefined): MediaRecorder {
  if (mimeType) {
    try {
      return new MediaRecorder(stream, { mimeType });
    } catch {
      return new MediaRecorder(stream);
    }
  }
  return new MediaRecorder(stream);
}

/** Starts recording active video and audio tracks into WebM chunks using MediaRecorder. */
export async function startRoomRecording(participants: RoomParticipantState[]): Promise<void> {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("Browser recording is not supported in this browser.");
  }
  cancelRoomRecording();
  const recordingStream = await buildRecordingStream(participants);
  const hasVideo = recordingStream.getVideoTracks().length > 0;
  const hasAudio = recordingStream.getAudioTracks().length > 0;
  const supportedMimeType = selectMimeType(hasVideo, hasAudio);

  recordedChunks = [];
  const recorder = createMediaRecorder(recordingStream, supportedMimeType);
  recordedMimeType =
    recorder.mimeType || supportedMimeType || (hasVideo ? "video/webm" : "audio/webm");

  recorder.ondataavailable = (chunkEvent: BlobEvent) => {
    if (chunkEvent.data.size > 0) recordedChunks.push(chunkEvent.data);
  };
  recorder.start(1_000);
  activeRecorder = recorder;
}

/** Stops the active MediaRecorder and uploads the recorded WebM blob to Nitro/Convex. */
export async function stopAndUploadRoomRecording(roomName: string): Promise<MeetingRecord> {
  const recorder = activeRecorder;
  activeRecorder = null;
  if (!recorder) throw new Error("No active recording in progress.");

  const recordingBlob = await new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(recordedChunks, { type: recordedMimeType }));
    recorder.onerror = () => reject(new Error("Recording stopped unexpectedly."));
    if (recorder.state !== "inactive") recorder.stop();
    else resolve(new Blob(recordedChunks, { type: recordedMimeType }));
  });

  releaseOwnedTracks();
  recordedChunks = [];
  if (recordingBlob.size === 0) throw new Error("Recorded file is empty.");

  const cleanMime = (recordingBlob.type || recordedMimeType).split(";")[0]?.trim() || "video/webm";
  const uploadResponse = await fetch(`/api/meetings/${encodeURIComponent(roomName)}/recording`, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": cleanMime },
    body: recordingBlob,
  });

  if (!uploadResponse.ok) {
    const errorBody = (await uploadResponse.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new Error(errorBody?.message || `Recording upload failed (${uploadResponse.status}).`);
  }

  return (await uploadResponse.json()) as MeetingRecord;
}

/** Cancels and discards any in-progress recording when tearing down a room. */
export function cancelRoomRecording(): void {
  if (activeRecorder && activeRecorder.state !== "inactive") activeRecorder.stop();
  activeRecorder = null;
  recordedChunks = [];
  releaseOwnedTracks();
}
