// Resumen: Agrega el callback opcional onOpenPasswordChange a UserDetailCardProps y renderiza el botón "Cambiar contraseña" en la fila de acciones del usuario.
import { Pressable, Text, View } from "react-native";
import { AdminStyles } from "@/constants/global-styles";
import AdminFilterChips from "@/components/admin/admin-filter";
import type { ResourceTypeFilter } from "@/hooks/use-admin-queries";
import { formatFullName, formatResourceLabel, formatUserLabel, isResourceAvailable, pickText } from "@/utils/admin-formatters";

const RESOURCE_TYPES: readonly ResourceTypeFilter[] = ["all", "inn", "room", "vehicle"];

interface UserDetailCardProps {
  user: any;
  userResources: any[];
  resourceTypeFilter: ResourceTypeFilter;
  loading: boolean;
  submitting: boolean;
  onClose: () => void;
  onResourceTypeFilterChange: (next: ResourceTypeFilter) => void;
  onToggleUserBlock: (user: any) => void;
  onOpenPasswordChange?: (user: any) => void;
  onToggleResourceAvailability: (resource: any) => void;
  onToggleResourceBlock: (resource: any) => void;
}

export default function UserDetailCard({
  user,
  userResources,
  resourceTypeFilter,
  loading,
  submitting,
  onClose,
  onResourceTypeFilterChange,
  onToggleUserBlock,
  onOpenPasswordChange,
  onToggleResourceAvailability,
  onToggleResourceBlock,
}: UserDetailCardProps) {
  const isUserBlocked = Number(user.block) === 1;

  return (
    <View style={AdminStyles.cardSelected}>
      <Text style={AdminStyles.cardTitle}>{formatUserLabel(user, "Detalle de usuario")}</Text>
      <Text style={AdminStyles.cardMeta}>
        Nombre: {formatFullName(user.first_name, user.last_name) || "Sin nombre"}
      </Text>
      <Text style={AdminStyles.cardMeta}>Correo: {pickText(user.email) || "Sin correo"}</Text>
      <Text style={AdminStyles.cardMeta}>
        Rol: {user.profile_type || "N/A"} | Estado: {isUserBlocked ? "Suspendido" : "Activo"}
      </Text>

      <View style={AdminStyles.actionRow}>
        <Pressable
          disabled={submitting}
          onPress={() => onToggleUserBlock(user)}
          style={isUserBlocked ? AdminStyles.primaryAction : AdminStyles.dangerAction}
        >
          <Text style={isUserBlocked ? AdminStyles.actionText : AdminStyles.actionTextDark}>
            {isUserBlocked ? "Desbloquear usuario" : "Suspender usuario"}
          </Text>
        </Pressable>
        <Pressable
          disabled={submitting}
          onPress={() => onOpenPasswordChange?.(user)}
          style={AdminStyles.primaryAction}
        >
          <Text style={AdminStyles.actionText}>Cambiar contraseña</Text>
        </Pressable>
        <Pressable onPress={onClose} style={AdminStyles.secondaryAction}>
          <Text style={AdminStyles.actionTextDark}>Cerrar ficha</Text>
        </Pressable>
      </View>

      <Text style={AdminStyles.cardTitle}>
        Bienes asociados ({pickText(user.email) || formatUserLabel(user, "Usuario")})
      </Text>
      <AdminFilterChips options={RESOURCE_TYPES} value={resourceTypeFilter} onChange={onResourceTypeFilterChange} />

      {userResources.map((resItem) => {
        const isBlocked = Number(resItem.block) === 1;
        const isCascadeBlocked = Boolean(resItem.inherited_block);
        const available = isResourceAvailable(resItem.status);
        const ownerEmail = pickText(resItem.owner_email, user.email);
        const badgeText = isBlocked
          ? "Bloqueado"
          : isCascadeBlocked
            ? "Bloqueado en cascada"
            : available
              ? "Disponible"
              : "Ocupada";

        return (
          <View key={`${resItem.resource_type}-${resItem.id}`} style={AdminStyles.card}>
            <Text style={AdminStyles.cardTitle}>{formatResourceLabel(resItem)}</Text>
            <Text style={AdminStyles.cardMeta}>
              Tipo: {resItem.resource_type || "bien"} | Disponibilidad: {available ? "Disponible" : "Ocupada"}
              {ownerEmail ? ` | Correo: ${ownerEmail}` : ""}
            </Text>
            <View style={AdminStyles.badgeRow}>
              <Text style={isBlocked || isCascadeBlocked ? AdminStyles.badgeBlocked : AdminStyles.badge}>
                {badgeText}
              </Text>
            </View>
            <View style={AdminStyles.actionRow}>
              <Pressable
                disabled={submitting}
                onPress={() => onToggleResourceAvailability(resItem)}
                style={available ? AdminStyles.secondaryAction : AdminStyles.primaryAction}
              >
                <Text style={available ? AdminStyles.actionTextDark : AdminStyles.actionText}>
                  {available ? "Marcar ocupada" : "Marcar disponible"}
                </Text>
              </Pressable>
              <Pressable
                disabled={submitting}
                onPress={() => onToggleResourceBlock(resItem)}
                style={isBlocked ? AdminStyles.primaryAction : AdminStyles.dangerAction}
              >
                <Text style={isBlocked ? AdminStyles.actionText : AdminStyles.actionTextDark}>
                  {isBlocked ? "Desbloquear bien" : "Bloquear bien"}
                </Text>
              </Pressable>
            </View>
          </View>
        );
      })}

      {!loading && userResources.length === 0 && (
        <Text style={AdminStyles.cardMeta}>Este usuario no tiene bienes registrados con este filtro.</Text>
      )}
    </View>
  );
}