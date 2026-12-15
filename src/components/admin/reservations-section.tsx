import { Pressable, Text, View } from "react-native";
import { AdminStyles } from "@/constants/global-styles";
import AdminFilterChips from "@/components/admin/admin-filter";
import { formatFullName, formatResourceLabel, pickText } from "@/utils/admin-formatters";

export type ReservationStatusFilter = "ALL" | "Pending" | "Confirmed" | "Cancelled";

const STATUS_OPTIONS: readonly ReservationStatusFilter[] = ["ALL", "Pending", "Confirmed", "Cancelled"];

interface ReservationsSectionProps {
  reservations: any[];
  statusFilter: ReservationStatusFilter;
  loading: boolean;
  submitting: boolean;
  onStatusFilterChange: (next: ReservationStatusFilter) => void;
  onStatusChange: (reservationId: number, nextStatus: "Confirmed" | "Cancelled" | "Pending") => void;
}

export default function ReservationsSection({
  reservations,
  statusFilter,
  loading,
  submitting,
  onStatusFilterChange,
  onStatusChange,
}: ReservationsSectionProps) {
  return (
    <View>
      <AdminFilterChips options={STATUS_OPTIONS} value={statusFilter} onChange={onStatusFilterChange} />

      {reservations.map((item) => {
        const clientDisplay =
          pickText(item.client_email, item.user_email, item.email) ||
          formatFullName(item.client_first_name, item.client_last_name) ||
          "Correo no disponible";
        const ownerDisplay =
          pickText(item.owner_email, item.inn_email) ||
          formatFullName(item.owner_first_name, item.owner_last_name) ||
          "Sin asignar";

        return (
          <View key={`res-${item.id}`} style={AdminStyles.card}>
            <Text style={AdminStyles.cardTitle}>
              Reserva #{item.id} — {item.status}
            </Text>
            <Text style={AdminStyles.cardMeta}>
              Usuario: {clientDisplay} | Bien: {formatResourceLabel(item)}
            </Text>
            <Text style={AdminStyles.cardMeta}>Posadero: {ownerDisplay}</Text>
            <View style={AdminStyles.actionRow}>
              <Pressable
                disabled={submitting}
                onPress={() => onStatusChange(Number(item.id), "Confirmed")}
                style={AdminStyles.primaryAction}
              >
                <Text style={AdminStyles.actionText}>Confirmar</Text>
              </Pressable>
              <Pressable
                disabled={submitting}
                onPress={() => onStatusChange(Number(item.id), "Cancelled")}
                style={AdminStyles.dangerAction}
              >
                <Text style={AdminStyles.actionTextDark}>Cancelar</Text>
              </Pressable>
            </View>
          </View>
        );
      })}

      {!loading && reservations.length === 0 && (
        <Text style={AdminStyles.cardMeta}>No hay reservaciones para el filtro seleccionado.</Text>
      )}
    </View>
  );
}