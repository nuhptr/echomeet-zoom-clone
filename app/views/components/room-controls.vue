<script setup lang="ts">
import {
  Check,
  LayoutGrid,
  Link2,
  Mic,
  MicOff,
  MonitorUp,
  PanelLeft,
  PanelRight,
  PhoneOff,
  Users,
  Video,
  VideoOff,
} from "lucide-vue-next";
import type { RoomLayoutMode } from "@models/meeting";
import ControlButton from "@views/components/control-button.vue";
import RecordButton from "@views/components/record-button.vue";

/** Defines properties for the floating bottom call controls toolbar. */
export interface RoomControlsProps {
  isMicrophoneEnabled: boolean;
  isCameraEnabled: boolean;
  isScreenSharing: boolean;
  isRecording: boolean;
  isSavingRecording: boolean;
  layoutMode: RoomLayoutMode;
  participantCount: number;
  canEndMeeting: boolean;
  isParticipantsOpen: boolean;
  hasCopiedInvite: boolean;
}

const props = defineProps<RoomControlsProps>();
const emit = defineEmits<{
  toggleMicrophone: [];
  toggleCamera: [];
  toggleScreenShare: [];
  toggleRecording: [];
  cycleLayout: [];
  toggleParticipants: [];
  copyInvite: [];
  leaveMeeting: [];
  endMeeting: [];
}>();
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-vela-border bg-vela-surface/95 px-5 py-3 shadow-2xl backdrop-blur-md"
  >
    <ControlButton
      :label="props.isMicrophoneEnabled ? 'Mute microphone' : 'Unmute microphone'"
      :tone="props.isMicrophoneEnabled ? 'neutral' : 'danger'"
      @activate="emit('toggleMicrophone')"
    >
      <Mic v-if="props.isMicrophoneEnabled" class="size-5" />
      <MicOff v-else class="size-5" />
    </ControlButton>

    <ControlButton
      :label="props.isCameraEnabled ? 'Turn camera off' : 'Turn camera on'"
      :tone="props.isCameraEnabled ? 'neutral' : 'danger'"
      @activate="emit('toggleCamera')"
    >
      <Video v-if="props.isCameraEnabled" class="size-5" />
      <VideoOff v-else class="size-5" />
    </ControlButton>

    <ControlButton
      label="Toggle screen sharing"
      :tone="props.isScreenSharing ? 'active' : 'neutral'"
      @activate="emit('toggleScreenShare')"
    >
      <MonitorUp class="size-5" />
    </ControlButton>

    <RecordButton
      v-if="props.canEndMeeting"
      :is-recording="props.isRecording"
      :is-saving-recording="props.isSavingRecording"
      @toggle="emit('toggleRecording')"
    />

    <ControlButton
      v-if="props.participantCount > 1"
      :label="`Switch layout (${props.layoutMode})`"
      :tone="props.layoutMode === 'grid' ? 'neutral' : 'active'"
      @activate="emit('cycleLayout')"
    >
      <LayoutGrid v-if="props.layoutMode === 'grid'" class="size-5" />
      <PanelLeft v-else-if="props.layoutMode === 'speaker-left'" class="size-5" />
      <PanelRight v-else class="size-5" />
    </ControlButton>

    <ControlButton
      label="Copy meeting invite link"
      :tone="props.hasCopiedInvite ? 'active' : 'neutral'"
      is-pill
      @activate="emit('copyInvite')"
    >
      <Check v-if="props.hasCopiedInvite" class="size-4" />
      <Link2 v-else class="size-4" />
      <span>{{ props.hasCopiedInvite ? "Copied" : "Invite" }}</span>
    </ControlButton>

    <ControlButton
      label="Toggle participant list"
      :tone="props.isParticipantsOpen ? 'active' : 'neutral'"
      is-pill
      @activate="emit('toggleParticipants')"
    >
      <Users class="size-4" />
      <span>{{ props.participantCount }}</span>
    </ControlButton>

    <ControlButton label="Leave meeting" tone="danger" is-pill @activate="emit('leaveMeeting')">
      <PhoneOff class="size-4" />
      <span>Leave</span>
    </ControlButton>

    <button
      v-if="props.canEndMeeting"
      type="button"
      class="medium-14 h-11 cursor-pointer rounded-full border border-vela-danger/60 bg-vela-danger/20 px-4 text-vela-text transition-colors hover:bg-vela-danger"
      @click="emit('endMeeting')"
    >
      End Call for All
    </button>
  </div>
</template>
