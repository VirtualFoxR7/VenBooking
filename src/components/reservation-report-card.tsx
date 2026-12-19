// Resumen: Actualiza InnkeeperReservationReportCard para mostrar el bien como {tipo bien}: {nombre bien} usando los campos de posadas, habitaciones y vehículos, conservando el formato amigable de fechas, estados y métodos de pago.
import { useState } from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";
import { Image } from "expo-image";
import { Colors } from "@/constants/colors";
import { AdminStyles, FormStyles } from "@/constants/global-styles";
import { SPACING } from "@/constants/theme";
import { ReservationItem } from "@/types/reservation";

interface InnkeeperReservationReportCardProps {
  reservation: ReservationItem;
  receiptUri: string | null;
  hasLoadError: boolean;
  isBusy: boolean;
  onReceiptError: (reservationId: number) => void;
  onApprove: (reservation: ReservationItem) => void;
  onCancel: (reservation: ReservationItem) => void;
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  mobile_payment: "Pago Móvil",
  bank_transfer: "Transferencia",
  binance: "Binance",
  paypal: "PayPal",
  zelle: "Zelle",
  zinli: "Zinli",
};

const STATUS_LABELS: Record<string, string> = {
  Pending: "Pendiente",
  Confirmed: "Confirmada",
  Cancelled: "Cancelada",
};

function formatDateDdMmYyyy(rawDate: string | null | undefined): string {
  if (!rawDate) return "Sin fecha";
  const match = String(rawDate).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  return String(rawDate);
}

function formatPaymentMethod(method: string | null | undefined): string {
  if (!method || !method.trim()) return "No especificado";
  const normalized = method.trim().toLowerCase();
  if (PAYMENT_METHOD_LABELS[normalized]) {
    return PAYMENT_METHOD_LABELS[normalized];
  }
  const clean = normalized.replace(/_/g, " ");
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function formatAssetLabel(reservation: ReservationItem): string {
  const extended = reservation as ReservationItem & {
    brand?: string;
    model?: string;
    registration_plate?: string;
    type?: string;
  };

  if (reservation.reservation_type === "inn") {
    const assetName =
      reservation.inn_name?.trim() ||
      (reservation.inn_id ? `Posada #${reservation.inn_id}` : "Sin nombre");
    return `Posada: ${assetName}`;
  }

  if (reservation.reservation_type === "room") {
    const roomTitle = reservation.room_number?.trim()
      ? `Habitación ${reservation.room_number.trim()}`
      : extended.type?.trim() ||
        (reservation.room_id ? `Habitación #${reservation.room_id}` : "Sin nombre");
    return `Habitación: ${roomTitle}`;
  }

  const vehicleName =
    reservation.vehicle_label?.trim() ||
    [extended.brand, extended.model].filter(Boolean).join(" ").trim() ||
    extended.registration_plate?.trim() ||
    (reservation.vehicle_id ? `Vehículo #${reservation.vehicle_id}` : "Sin nombre");
  return `Vehículo: ${vehicleName}`;
}

export function InnkeeperReservationReportCard({
  reservation,
  receiptUri,
  hasLoadError,
  isBusy,
  onReceiptError,
  onApprove,
  onCancel,
}: InnkeeperReservationReportCardProps) {
  const [expanded, setExpanded] = useState(false);

  const targetLabel = formatAssetLabel(reservation);
  const statusLabel = STATUS_LABELS[reservation.status] || reservation.status;
  const formattedStart = formatDateDdMmYyyy(reservation.start_date);
  const formattedEnd = formatDateDdMmYyyy(reservation.end_date);
  const paymentLabel = formatPaymentMethod(reservation.payment_method);

  return (
    <>
      <View style={AdminStyles.reservationCard}>
        <Text style={AdminStyles.reservationTitle}>
          Solicitud #{reservation.id} — {targetLabel}
        </Text>
        <Text style={AdminStyles.reservationMeta}>Estado: {statusLabel}</Text>
        <Text style={AdminStyles.reservationMeta}>
          Fechas: {formattedStart} al {formattedEnd}
        </Text>
        <Text style={AdminStyles.reservationMeta}>
          Total a pagar: ${Number(reservation.total_amount || 0).toFixed(2)}
        </Text>
        <Text style={AdminStyles.reservationMeta}>
          Forma de pago: {paymentLabel}
        </Text>
        <Text style={AdminStyles.reservationMeta}>
          Referencia: {reservation.reference_code || "Sin referencia"}
        </Text>

        {receiptUri && !hasLoadError ? (
          <TouchableOpacity
            activeOpacity={0.85}
            style={{ marginTop: SPACING.sm }}
            onPress={() => setExpanded(true)}
          >
            <Image
              source={{ uri: receiptUri }}
              style={{ width: "100%", height: 180, borderRadius: 8 }}
              contentFit="contain"
              onError={() => onReceiptError(reservation.id)}
            />
            <Text style={AdminStyles.reservationMeta}>Toca para ampliar</Text>
          </TouchableOpacity>
        ) : reservation.receipt_path ? (
          <Text style={AdminStyles.reservationMeta}>
            No se pudo cargar la vista previa del comprobante.
          </Text>
        ) : null}

        {reservation.status === "Pending" && (
          <View style={AdminStyles.reservationActionsRow}>
            <TouchableOpacity
              style={[
                AdminStyles.approveButton,
                isBusy && FormStyles.buttonDisabled,
              ]}
              disabled={isBusy}
              onPress={() => onApprove(reservation)}
            >
              <Text style={FormStyles.buttonText}>
                {isBusy ? "Actualizando..." : "Confirmar"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                AdminStyles.rejectButton,
                isBusy && FormStyles.buttonDisabled,
              ]}
              disabled={isBusy}
              onPress={() => onCancel(reservation)}
            >
              <Text style={FormStyles.buttonText}>
                {isBusy ? "Actualizando..." : "Cancelar"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <Modal
        visible={expanded && Boolean(receiptUri)}
        transparent
        animationType="fade"
        onRequestClose={() => setExpanded(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: Colors.background,
            justifyContent: "space-between",
            padding: SPACING.md,
          }}
        >
          <View style={AdminStyles.reservationCard}>
            <Text style={AdminStyles.reservationTitle}>
              Comprobante de pago — Solicitud #{reservation.id}
            </Text>
            <Text style={AdminStyles.reservationMeta}>
              {targetLabel} · {paymentLabel}
            </Text>
          </View>

          {receiptUri ? (
            <TouchableOpacity
              activeOpacity={1}
              style={{ flex: 1, justifyContent: "center" }}
              onPress={() => setExpanded(false)}
            >
              <Image
                source={{ uri: receiptUri }}
                style={{ width: "100%", height: "80%" }}
                contentFit="contain"
              />
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={FormStyles.button}
            onPress={() => setExpanded(false)}
          >
            <Text style={FormStyles.buttonText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
}