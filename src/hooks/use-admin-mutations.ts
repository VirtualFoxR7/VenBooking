import { useState } from "react";
import api from "@/services/axios";
import {
  formatFullName,
  formatResourceLabel,
  isResourceAvailable,
  pickText,
  resolveToggleableKind,
} from "@/utils/admin-formatters";

interface AdminMutationCallbacks {
  onReservationsUpdated: () => Promise<void> | void;
  onUsersUpdated: () => Promise<void> | void;
  onUserBlockChanged: (nextBlock: 0 | 1) => void;
  onResourcesUpdated: () => Promise<void> | void;
  onFeedback: (msg: string | null) => void;
}

export function useAdminMutations({
  onReservationsUpdated,
  onUsersUpdated,
  onUserBlockChanged,
  onResourcesUpdated,
  onFeedback,
}: AdminMutationCallbacks) {
  const [submitting, setSubmitting] = useState(false);

  const runMutation = async (
    action: () => Promise<void>,
    successMsg: string,
    errorMsg: string,
    onDone?: () => Promise<void> | void
  ) => {
    setSubmitting(true);
    onFeedback(null);
    try {
      await action();
      onFeedback(successMsg);
      if (onDone) await onDone();
    } catch (error) {
      console.error(`${errorMsg}:`, error);
      onFeedback(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const changeReservationStatus = (
    reservationId: number,
    nextStatus: "Confirmed" | "Cancelled" | "Pending"
  ) =>
    runMutation(
      () => api.patch(`/admin/reservations/${reservationId}/status`, { status: nextStatus }).then(() => undefined),
      `Reservación #${reservationId} actualizada a ${nextStatus}.`,
      "Error al cambiar el estado de la reservación.",
      onReservationsUpdated
    );

  const toggleUserBlock = (user: any) => {
    const isCurrentlyBlocked = Number(user.block) === 1;
    const nextBlocked = !isCurrentlyBlocked;
    const userDisplay = pickText(user.email) || formatFullName(user.first_name, user.last_name) || "usuario";
    return runMutation(
      () => api.patch(`/admin/users/${user.id}/block`, { blocked: nextBlocked }).then(() => undefined),
      nextBlocked ? `Usuario ${userDisplay} suspendido.` : `Usuario ${userDisplay} reactivado.`,
      "No se pudo actualizar el estado de bloqueo del usuario.",
      async () => {
        onUserBlockChanged(nextBlocked ? 1 : 0);
        await onUsersUpdated();
      }
    );
  };

  const toggleResourceAvailability = (resource: any) => {
    const kind = resolveToggleableKind(resource.resource_type || resource.type);
    const resourceDisplay = formatResourceLabel(resource);
    if (!kind) {
      onFeedback(`No se puede alternar disponibilidad para ${resourceDisplay}.`);
      return Promise.resolve();
    }
    const nextAvailable = !isResourceAvailable(resource.status);
    return runMutation(
      () => api.patch(`/admin/resources/${kind}/${resource.id}/toggle-status`).then(() => undefined),
      nextAvailable ? `${resourceDisplay} marcada como disponible.` : `${resourceDisplay} marcada como ocupada.`,
      "No se pudo cambiar la disponibilidad del bien.",
      onResourcesUpdated
    );
  };

  const toggleResourceBlock = (resource: any) => {
    const resourceType = String(resource.resource_type || "").toLowerCase();
    const isCurrentlyBlocked = Number(resource.block) === 1;
    const nextBlocked = !isCurrentlyBlocked;
    const resourceDisplay = formatResourceLabel(resource);
    return runMutation(
      () => api.patch(`/admin/resources/${resourceType}/${resource.id}/block`, { blocked: nextBlocked }).then(() => undefined),
      nextBlocked ? `${resourceDisplay} bloqueado.` : `${resourceDisplay} desbloqueado.`,
      "No se pudo actualizar la disponibilidad del bien.",
      onResourcesUpdated
    );
  };

  return {
    submitting,
    changeReservationStatus,
    toggleUserBlock,
    toggleResourceAvailability,
    toggleResourceBlock,
  };
}