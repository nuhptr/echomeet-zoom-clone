import { Room, RoomEvent } from "livekit-client";
import type { RoomParticipantState, VideoRoomPort } from "@models/video-client";
import { collectRoomParticipants, PARTICIPANT_SYNC_EVENTS } from "@data/livekit-participant-mapper";

type ParticipantListener = (participants: RoomParticipantState[]) => void;
type DisconnectListener = () => void;

/**
 * Adapts the livekit-client Room SDK to the VideoRoomPort interface for MVVM decoupling.
 */
export class LiveKitRoomAdapter implements VideoRoomPort {
  private readonly room: Room;
  private readonly participantListeners: Set<ParticipantListener> = new Set();
  private readonly disconnectListeners: Set<DisconnectListener> = new Set();

  public constructor() {
    this.room = new Room({ adaptiveStream: false, dynacast: true });
    this.registerRoomListeners();
  }

  /** Connects to a LiveKit server using the issued room token and emits initial state. */
  public async connect(serverUrl: string, token: string): Promise<void> {
    await this.room.connect(serverUrl, token);
    this.notifyParticipantsChanged();
  }

  /** Disconnects from the active LiveKit room and clears all registered listeners. */
  public async disconnect(): Promise<void> {
    await this.room.disconnect();
    this.participantListeners.clear();
    this.disconnectListeners.clear();
  }

  /** Enables or disables the local participant microphone track. */
  public async setMicrophoneEnabled(enabled: boolean): Promise<void> {
    await this.room.localParticipant.setMicrophoneEnabled(enabled);
    this.notifyParticipantsChanged();
  }

  /** Enables or disables the local participant camera track. */
  public async setCameraEnabled(enabled: boolean): Promise<void> {
    await this.room.localParticipant.setCameraEnabled(enabled);
    this.notifyParticipantsChanged();
  }

  /** Enables or disables local screen sharing for the current participant. */
  public async setScreenShareEnabled(enabled: boolean): Promise<void> {
    await this.room.localParticipant.setScreenShareEnabled(enabled);
    this.notifyParticipantsChanged();
  }

  /** Subscribes to participant list and media track state updates. */
  public subscribeParticipants(listener: ParticipantListener): () => void {
    this.participantListeners.add(listener);
    return () => {
      this.participantListeners.delete(listener);
    };
  }

  /** Subscribes to room disconnection notifications. */
  public subscribeDisconnected(listener: DisconnectListener): () => void {
    this.disconnectListeners.add(listener);
    return () => {
      this.disconnectListeners.delete(listener);
    };
  }

  private registerRoomListeners(): void {
    for (const roomEvent of PARTICIPANT_SYNC_EVENTS) {
      this.room.on(roomEvent, () => this.notifyParticipantsChanged());
    }
    this.room.on(RoomEvent.Disconnected, () => {
      for (const listener of this.disconnectListeners) {
        listener();
      }
    });
  }

  private notifyParticipantsChanged(): void {
    const allParticipants = collectRoomParticipants(this.room);
    for (const listener of this.participantListeners) {
      listener(allParticipants);
    }
  }
}
