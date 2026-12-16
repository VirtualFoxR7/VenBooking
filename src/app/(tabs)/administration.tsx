// Resumen: Renderiza AdministrationScreen aplicando tabButtonActive/tabTextActive y secondaryActionActive/actionTextLight para resaltar con claridad la pestaña y la acción seleccionadas.
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { Colors } from "@/constants/colors";
import { AdminStyles } from "@/constants/global-styles";
import ReservationsSection, { type ReservationStatusFilter } from "@/components/admin/reservations-section";
import UsersSection from "@/components/admin/users-section";
import AuditSection from "@/components/admin/audit-section";
import Register from "@/components/forms/auth/register";
import PasswordChange from "@/components/forms/auth/password-change";
import { type ResourceTypeFilter, useAdminQueries } from "@/hooks/use-admin-queries";
import { useAdminMutations } from "@/hooks/use-admin-mutations";

type SectionTab = "reservations" | "users" | "audit";

const SECTIONS: { key: SectionTab; label: string; clearUser?: boolean }[] = [
  { key: "reservations", label: "Reservaciones", clearUser: true },
  { key: "users", label: "Usuarios" },
  { key: "audit", label: "Auditoría", clearUser: true },
];

export default function AdministrationScreen() {
  const [activeSection, setActiveSection] = useState<SectionTab>("reservations");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showCreateUserForm, setShowCreateUserForm] = useState(false);

  const [reservations, setReservations] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<ReservationStatusFilter>("ALL");

  const [users, setUsers] = useState<any[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [passwordTargetUser, setPasswordTargetUser] = useState<any | null>(null);
  const [userResources, setUserResources] = useState<any[]>([]);
  const [resourceTypeFilter, setResourceTypeFilter] = useState<ResourceTypeFilter>("all");

  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const { loading, queryError, fetchReservations, fetchUsers, fetchUserResources, fetchAuditLogs } =
    useAdminQueries();

  const loadReservations = useCallback(
    async (filter: ReservationStatusFilter) => {
      const data = await fetchReservations(filter === "ALL" ? undefined : filter);
      if (data !== null) setReservations(Array.isArray(data) ? data : []);
    },
    [fetchReservations]
  );

  const loadUsers = useCallback(
    async (role: string) => {
      const data = await fetchUsers(role === "all" ? undefined : role);
      if (data !== null) setUsers(Array.isArray(data) ? data : []);
    },
    [fetchUsers]
  );

  const loadUserResources = useCallback(
    async (userId: number, typeFilter: ResourceTypeFilter) => {
      const data = await fetchUserResources(userId, typeFilter);
      if (data !== null) setUserResources(data);
    },
    [fetchUserResources]
  );

  const loadAuditLogs = useCallback(async () => {
    const data = await fetchAuditLogs();
    if (data !== null) setAuditLogs(Array.isArray(data) ? data : []);
  }, [fetchAuditLogs]);

  const {
    submitting,
    changeReservationStatus,
    toggleUserBlock,
    toggleResourceAvailability,
    toggleResourceBlock,
  } = useAdminMutations({
    onReservationsUpdated: () => loadReservations(statusFilter),
    onUsersUpdated: () => loadUsers(roleFilter),
    onUserBlockChanged: (nextBlock) => {
      setSelectedUser((prev: any) => (prev ? { ...prev, block: nextBlock } : null));
    },
    onResourcesUpdated: async () => {
      if (selectedUser?.id) {
        await loadUserResources(Number(selectedUser.id), resourceTypeFilter);
      }
    },
    onFeedback: setFeedback,
  });

  useEffect(() => {
    if (activeSection === "reservations") loadReservations(statusFilter);
    else if (activeSection === "users") loadUsers(roleFilter);
    else if (activeSection === "audit") loadAuditLogs();
  }, [activeSection, statusFilter, roleFilter, loadReservations, loadUsers, loadAuditLogs]);

  useEffect(() => {
    if (selectedUser?.id) loadUserResources(Number(selectedUser.id), resourceTypeFilter);
    else setUserResources([]);
  }, [selectedUser, resourceTypeFilter, loadUserResources]);

  const handleUserCreated = useCallback(async () => {
    setShowCreateUserForm(false);
    setPasswordTargetUser(null);
    setFeedback("Usuario registrado y auditoría actualizada.");
    await Promise.all([loadUsers(roleFilter), loadAuditLogs()]);
  }, [loadUsers, roleFilter, loadAuditLogs]);

  const handleOpenPasswordChange = useCallback((targetUser: any) => {
    setShowCreateUserForm(false);
    setPasswordTargetUser(targetUser);
  }, []);

  const handlePasswordChangeSuccess = useCallback(async () => {
    setPasswordTargetUser(null);
    setFeedback("Contraseña del usuario actualizada y auditoría registrada.");
    await Promise.all([loadUsers(roleFilter), loadAuditLogs()]);
  }, [loadUsers, roleFilter, loadAuditLogs]);

  const visibleMessage = feedback || queryError;

  return (
    <View style={AdminStyles.container}>
      <Text style={AdminStyles.headerTitle}>Administración</Text>
      <Text style={AdminStyles.subtitle}>
        Panel de moderación de reservaciones, usuarios, bienes y auditoría.
      </Text>

      <View style={AdminStyles.subpanelRow}>
        {SECTIONS.map((sec) => {
          const isActive = activeSection === sec.key;
          return (
            <Pressable
              key={sec.key}
              onPress={() => {
                if (sec.clearUser) setSelectedUser(null);
                if (sec.key !== "users") {
                  setShowCreateUserForm(false);
                  setPasswordTargetUser(null);
                }
                setActiveSection(sec.key);
              }}
              style={isActive ? AdminStyles.tabButtonActive : AdminStyles.tabButton}
            >
              <Text style={isActive ? AdminStyles.tabTextActive : AdminStyles.tabText}>
                {sec.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {activeSection === "users" && (
        <View style={AdminStyles.subpanelRow}>
          <Pressable
            onPress={() => {
              setSelectedUser(null);
              setPasswordTargetUser(null);
              setShowCreateUserForm((prev) => !prev);
            }}
            style={
              showCreateUserForm
                ? AdminStyles.secondaryActionActive
                : AdminStyles.secondaryAction
            }
          >
            <Text
              style={
                showCreateUserForm
                  ? AdminStyles.actionTextLight
                  : AdminStyles.actionTextDark
              }
            >
              {showCreateUserForm ? "Volver a usuarios" : "Registrar usuario"}
            </Text>
          </Pressable>
        </View>
      )}

      {visibleMessage && <Text style={AdminStyles.cardMeta}>{visibleMessage}</Text>}
      {(loading || submitting) && <ActivityIndicator size="small" color={Colors.primary} />}

      <ScrollView contentContainerStyle={AdminStyles.scrollContent} showsVerticalScrollIndicator={false}>
        {activeSection === "reservations" && (
          <ReservationsSection
            reservations={reservations}
            statusFilter={statusFilter}
            loading={loading}
            submitting={submitting}
            onStatusFilterChange={setStatusFilter}
            onStatusChange={changeReservationStatus}
          />
        )}

        {activeSection === "users" && showCreateUserForm && (
          <Register
            isAdminMode
            skipEmailVerification
            onSuccess={handleUserCreated}
          />
        )}

        {activeSection === "users" && !showCreateUserForm && passwordTargetUser && (
          <PasswordChange
            isAdminMode
            targetUser={passwordTargetUser}
            onSuccess={handlePasswordChangeSuccess}
            onCancel={() => setPasswordTargetUser(null)}
          />
        )}

        {activeSection === "users" && !showCreateUserForm && !passwordTargetUser && (
          <UsersSection
            users={users}
            roleFilter={roleFilter}
            selectedUser={selectedUser}
            userResources={userResources}
            resourceTypeFilter={resourceTypeFilter}
            loading={loading}
            submitting={submitting}
            onRoleFilterChange={setRoleFilter}
            onSelectUser={setSelectedUser}
            onResourceTypeFilterChange={setResourceTypeFilter}
            onToggleUserBlock={toggleUserBlock}
            onOpenPasswordChange={handleOpenPasswordChange}
            onToggleResourceAvailability={toggleResourceAvailability}
            onToggleResourceBlock={toggleResourceBlock}
          />
        )}

        {activeSection === "audit" && <AuditSection auditLogs={auditLogs} loading={loading} />}
      </ScrollView>
    </View>
  );
}