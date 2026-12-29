/**
 * Represents a connected local or remote participant inside a WebRTC room.
 */
export interface RoomParticipantState {
  identity: string;
  displayName: string;
  isLocal: boolean;
  isMicrophoneEnabled: boolean;
  isCameraEnabled: boolean;
  isScreenShareEnabled: boolean;
  videoStream: MediaStream | null;
  audioStream: MediaStream | null;
}

/**
 * Abstracts real-time WebRTC room operations so Vue ViewModels never couple
 * directly to livekit-client internals (Dependency Inversion Principle).
 */
export interface VideoRoomPort {
  connect(serverUrl: string, token: string): Promise<void>;
  disconnect(): Promise<void>;
  setMicrophoneEnabled(enabled: boolean): Promise<void>;
  setCameraEnabled(enabled: boolean): Promise<void>;
  setScreenShareEnabled(enabled: boolean): Promise<void>;
  subscribeParticipants(listener: (participants: RoomParticipantState[]) => void): () => void;
  subscribeDisconnected(listener: () => void): () => void;
}
