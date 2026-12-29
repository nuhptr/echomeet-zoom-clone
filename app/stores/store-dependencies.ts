import type { MeetingRepositoryPort } from "@models/meeting-repository";
import type { VideoRoomPort } from "@models/video-client";
import { HttpMeetingRepository } from "@data/meeting-api";
import { LiveKitRoomAdapter } from "@data/livekit-room";

/**
 * Defines injectable infrastructure dependencies used by VelaMeet Pinia stores
 * so state containers depend on port abstractions rather than concrete adapters (DIP).
 */
export interface StoreDependencies {
  meetingRepository: MeetingRepositoryPort;
  createVideoRoom: () => VideoRoomPort;
}

const defaultDependencies: StoreDependencies = {
  meetingRepository: new HttpMeetingRepository(),
  createVideoRoom: () => new LiveKitRoomAdapter(),
};

let activeDependencies: StoreDependencies = { ...defaultDependencies };

/**
 * Returns the active store dependency ports used by Pinia stores at runtime.
 */
export function getStoreDependencies(): StoreDependencies {
  return activeDependencies;
}

/**
 * Overrides one or more store dependency ports for isolated testing or Storybook previews.
 */
export function configureStoreDependencies(overrides: Partial<StoreDependencies>): void {
  activeDependencies = { ...activeDependencies, ...overrides };
}

/**
 * Restores the default HTTP and LiveKit adapters for VelaMeet Pinia stores.
 */
export function resetStoreDependencies(): void {
  activeDependencies = { ...defaultDependencies };
}
