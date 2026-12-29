import { defineSchema, defineTable } from "convex/server";
import { v as validator } from "convex/values";

/**
 * Defines the persistent Convex database schema for VelaMeet meetings,
 * indexed by identifier, LiveKit room name, and Clerk host user ID.
 */
export default defineSchema({
  meetings: defineTable({
    identifier: validator.string(),
    roomName: validator.string(),
    title: validator.string(),
    description: validator.string(),
    hostUserId: validator.string(),
    hostDisplayName: validator.string(),
    scheduledAt: validator.string(),
    status: validator.union(
      validator.literal("upcoming"),
      validator.literal("live"),
      validator.literal("ended"),
    ),
    recordingUrl: validator.union(validator.string(), validator.null()),
  })
    .index("by_identifier", ["identifier"])
    .index("by_room_name", ["roomName"])
    .index("by_host_user_id", ["hostUserId"])
    .index("by_host_and_scheduled", ["hostUserId", "scheduledAt"]),
});
