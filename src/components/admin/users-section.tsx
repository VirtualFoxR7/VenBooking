import { Pressable, Text, View } from "react-native";
import { AdminStyles } from "@/constants/global-styles";
import AdminFilterChips from "@/components/admin/admin-filter";
import UserDetailCard from "@/components/admin/user-detail-card";
import type { ResourceTypeFilter } from "@/hooks/use-admin-queries";
import { formatFullName, pickText } from "@/utils/admin-formatters";

const ROLE_OPTIONS = ["all", "turista", "posadero", "administrador"] as const;

interface UsersSectionProps {
  users: any[];
  roleFilter: string;
  selectedUser: any | null;
  userResources: any[];
  resourceTypeFilter: ResourceTypeFilter;
  loading: boolean;
  submitting: boolean;
  onRoleFilterChange: (next: string) => void;
  onSelectUser: (user: any | null) => void;
  onResourceTypeFilterChange: (next: ResourceTypeFilter) => void;
  onToggleUserBlock: (user: any) => void;
  onOpenPasswordChange?: (user: any) => void;
  onToggleResourceAvailability: (resource: any) => void;
  onToggleResourceBlock: (resource: any) => void;
}

export default function UsersSection({
  users,
  roleFilter,
  selectedUser,
  userResources,
  resourceTypeFilter,
  loading,
  submitting,
  onRoleFilterChange,
  onSelectUser,
  onResourceTypeFilterChange,
  onToggleUserBlock,
  onOpenPasswordChange,
  onToggleResourceAvailability,
  onToggleResourceBlock,
}: UsersSectionProps) {
  return (
    <View>
      <AdminFilterChips options={ROLE_OPTIONS} value={roleFilter} onChange={onRoleFilterChange} />

      {users.map((usr) => {
        const isSelected = selectedUser?.id === usr.id;
        const headerTitle =
          pickText(usr.email) || formatFullName(usr.first_name, usr.last_name) || "Usuario";

        return (
          <View
            key={`usr-${usr.id}`}
            style={isSelected ? AdminStyles.cardSelected : AdminStyles.card}
          >
            <Pressable onPress={() => onSelectUser(isSelected ? null : usr)}>
              <Text style={AdminStyles.cardTitle}>{headerTitle}</Text>
              {!isSelected && (
                <>
                  <Text style={AdminStyles.cardMeta}>
                    {formatFullName(usr.first_name, usr.last_name) || "Sin nombre"}
                  </Text>
                  <Text style={AdminStyles.cardMeta}>
                    Rol: {usr.profile_type || "N/A"} | {Number(usr.block) === 1 ? "Suspendido" : "Activo"}
                  </Text>
                </>
              )}
            </Pressable>

            {isSelected && (
              <UserDetailCard
                user={selectedUser}
                userResources={userResources}
                resourceTypeFilter={resourceTypeFilter}
                loading={loading}
                submitting={submitting}
                onClose={() => onSelectUser(null)}
                onResourceTypeFilterChange={onResourceTypeFilterChange}
                onToggleUserBlock={onToggleUserBlock}
                onOpenPasswordChange={onOpenPasswordChange}
                onToggleResourceAvailability={onToggleResourceAvailability}
                onToggleResourceBlock={onToggleResourceBlock}
              />
            )}
          </View>
        );
      })}

      {!loading && users.length === 0 && (
        <Text style={AdminStyles.cardMeta}>No hay usuarios para el rol seleccionado.</Text>
      )}
    </View>
  );
}