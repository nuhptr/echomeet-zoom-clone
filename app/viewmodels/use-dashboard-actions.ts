import type { Ref } from "vue";
import { storeToRefs } from "pinia";
import { type DashboardModalMode, useDashboardModalStore } from "@stores/dashboard-modal";

export type { DashboardModalMode } from "@stores/dashboard-modal";

/**
 * Exposes Pinia-backed modal state and handlers for dashboard quick-action cards.
 */
export interface DashboardActionsViewModel {
  activeModal: Ref<DashboardModalMode>;
  meetingTitle: Ref<string>;
  meetingDescription: Ref<string>;
  scheduledDateTime: Ref<string>;
  joinRoomInput: Ref<string>;
  createdRoomName: Ref<string>;
  isSubmitting: Ref<boolean>;
  errorMessage: Ref<string | null>;
  openModal: (mode: Exclude<DashboardModalMode, null>) => void;
  closeModal: () => void;
  confirmModalAction: () => Promise<void>;
}

/**
 * Binds dashboard quick-action views to the shared Pinia `dashboard-modal` store.
 */
export function useDashboardActions(): DashboardActionsViewModel {
  const dashboardModalStore = useDashboardModalStore();
  const {
    activeModal,
    meetingTitle,
    meetingDescription,
    scheduledDateTime,
    joinRoomInput,
    createdRoomName,
    isSubmitting,
    errorMessage,
  } = storeToRefs(dashboardModalStore);

  return {
    activeModal,
    meetingTitle,
    meetingDescription,
    scheduledDateTime,
    joinRoomInput,
    createdRoomName,
    isSubmitting,
    errorMessage,
    openModal: dashboardModalStore.openModal,
    closeModal: dashboardModalStore.closeModal,
    confirmModalAction: dashboardModalStore.confirmModalAction,
  };
}
