// Resumen: Actualiza AuditSection para envolver el mapeo de registros con separación vertical y mostrar la tarjeta con estilo propio de AdminStyles.
import { Text, View } from "react-native";
import { AdminStyles } from "@/constants/global-styles";
import { pickText } from "@/utils/admin-formatters";

interface AuditSectionProps {
  auditLogs: any[];
  loading: boolean;
}

export default function AuditSection({ auditLogs, loading }: AuditSectionProps) {
  return (
    <View>
      {auditLogs.map((log, idx) => {
        const actorDisplay = pickText(log.actor_email, log.user_email, log.email) || "Responsable sin correo";
        const tableName = pickText(log.table_name, log.tableName);
        const targetDisplay = pickText(log.affected_label, log.target_label) || tableName || "registro";

        return (
          <View key={`log-${log.id ?? idx}`} style={AdminStyles.card}>
            <Text style={AdminStyles.cardTitle}>
              {log.action || "ACCIÓN"} — {targetDisplay}
            </Text>
            <Text style={AdminStyles.cardMeta}>
              Responsable: {actorDisplay} | Tabla: {tableName || "N/A"}
            </Text>
          </View>
        );
      })}

      {!loading && auditLogs.length === 0 && (
        <Text style={AdminStyles.cardMeta}>No hay registros de auditoría disponibles.</Text>
      )}
    </View>
  );
}