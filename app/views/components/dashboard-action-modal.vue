<script setup lang="ts">
import { computed } from "vue";
import { useDashboardActions } from "@viewmodels/use-dashboard-actions";
import MeetingModal from "@views/components/meeting-modal.vue";

const dashboard = useDashboardActions();

const modalTitle = computed<string>(() => {
  if (dashboard.activeModal.value === "instant") return "Start an Instant Meeting";
  if (dashboard.activeModal.value === "schedule") return "Schedule a Meeting";
  if (dashboard.activeModal.value === "join") return "Join a Meeting";
  return "Meeting Scheduled";
});

const modalConfirmLabel = computed<string>(() => {
  if (dashboard.activeModal.value === "instant") return "Start Meeting";
  if (dashboard.activeModal.value === "schedule") return "Create Meeting";
  if (dashboard.activeModal.value === "join") return "Join Room";
  return "Copy Invite Link";
});

const inputClass =
  "regular-14 rounded-lg border border-vela-border bg-vela-surface-elevated px-3.5 py-2.5 text-vela-text outline-none focus:border-vela-primary";
</script>

<template>
  <MeetingModal
    :is-open="dashboard.activeModal.value !== null"
    :title="modalTitle"
    :confirm-label="modalConfirmLabel"
    :is-submitting="dashboard.isSubmitting.value"
    @close="dashboard.closeModal()"
    @confirm="dashboard.confirmModalAction()"
  >
    <div v-if="dashboard.activeModal.value === 'instant'" class="flex flex-col gap-3">
      <input
        v-model="dashboard.meetingTitle.value"
        type="text"
        placeholder="Meeting title (optional)"
        :class="inputClass"
      />
    </div>

    <div v-else-if="dashboard.activeModal.value === 'schedule'" class="flex flex-col gap-3">
      <input
        v-model="dashboard.meetingTitle.value"
        type="text"
        placeholder="Meeting title"
        :class="inputClass"
      />
      <textarea
        v-model="dashboard.meetingDescription.value"
        rows="3"
        placeholder="Description or agenda"
        :class="inputClass"
      />
      <input
        v-model="dashboard.scheduledDateTime.value"
        type="datetime-local"
        :class="inputClass"
      />
    </div>

    <div v-else-if="dashboard.activeModal.value === 'join'" class="flex flex-col gap-3">
      <input
        v-model="dashboard.joinRoomInput.value"
        type="text"
        placeholder="Paste meeting URL or room ID"
        :class="inputClass"
      />
    </div>

    <p
      v-else-if="dashboard.activeModal.value === 'created'"
      class="regular-14 rounded-lg bg-vela-surface-elevated p-3.5 text-vela-text-muted"
    >
      Room ID: <strong class="text-vela-text">{{ dashboard.createdRoomName.value }}</strong>
    </p>

    <p v-if="dashboard.errorMessage.value" class="regular-14 text-vela-danger">
      {{ dashboard.errorMessage.value }}
    </p>
  </MeetingModal>
</template>
