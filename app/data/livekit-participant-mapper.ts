import { RoomEvent, Track, type Participant, type Room } from "livekit-client";
import type { RoomParticipantState } from "@models/video-client";

/**
 * Lists LiveKit room lifecycle and track events that require syncing participant state.
 */
export const PARTICIPANT_SYNC_EVENTS: readonly RoomEvent[] = [
  RoomEvent.ParticipantConnected,
  RoomEvent.ParticipantDisconnected,
  RoomEvent.TrackSubscribed,
  RoomEvent.TrackUnsubscribed,
  RoomEvent.TrackMuted,
  RoomEvent.TrackUnmuted,
  RoomEvent.LocalTrackPublished,
  RoomEvent.LocalTrackUnpublished,
];

function buildMediaStream(mediaStreamTrack: MediaStreamTrack | undefined): MediaStream | null {
  return mediaStreamTrack ? new MediaStream([mediaStreamTrack]) : null;
}

/**
 * Converts a LiveKit Participant instance into a framework-agnostic RoomParticipantState.
 */
export function mapParticipantState(
  participant: Participant,
  isLocal: boolean,
): RoomParticipantState {
  const screenSharePublication = participant.getTrackPublication(Track.Source.ScreenShare);
  const cameraPublication = participant.getTrackPublication(Track.Source.Camera);
  const microphonePublication = participant.getTrackPublication(Track.Source.Microphone);

  const isScreenShareEnabled = Boolean(
    screenSharePublication?.track && !screenSharePublication.isMuted,
  );
  const isCameraEnabled = Boolean(cameraPublication?.track && !cameraPublication.isMuted);
  const isMicrophoneEnabled = Boolean(
    microphonePublication?.track && !microphonePublication.isMuted,
  );

  const activeVideoTrack = isScreenShareEnabled
    ? screenSharePublication?.track?.mediaStreamTrack
    : isCameraEnabled
      ? cameraPublication?.track?.mediaStreamTrack
      : undefined;

  const activeAudioTrack =
    !isLocal && isMicrophoneEnabled ? microphonePublication?.track?.mediaStreamTrack : undefined;

  return {
    identity: participant.identity,
    displayName: participant.name || participant.identity,
    isLocal,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenShareEnabled,
    videoStream: buildMediaStream(activeVideoTrack),
    audioStream: buildMediaStream(activeAudioTrack),
  };
}

/**
 * Collects the local participant and all remote participants from an active LiveKit room.
 */
export function collectRoomParticipants(room: Room): RoomParticipantState[] {
  const localState = mapParticipantState(room.localParticipant, true);
  const remoteStates = Array.from(room.remoteParticipants.values()).map((participant) =>
    mapParticipantState(participant, false),
  );
  return [localState, ...remoteStates];
}
