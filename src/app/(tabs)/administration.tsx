// Resumen: Ajusta administration.tsx para mostrar correos electrónicos y descripciones de bienes en lugar de IDs numéricos conservando su estructura y estilos.
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import api from "@/services/axios";
import { Colors } from "@/constants/colors";
import { AdminStyles, PressableStyles } from "@/constants/global-styles";

type SectionTab = "reservations" | "users" | "audit";
type ReservationStatusFilter = "ALL" | "Pending" | "Confirmed" | "Cancelled";
type ResourceTypeFilter = "all" | "inn" | "room" | "vehicle";

const pickText = (...values: unknown[]): string | null => {
  for (const val of values) {
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
  }
  return null;
};

const formatUserLabel = (user: any, fallback = "Usuario"): string => {
  const email = pickText(user?.email, user?.user_email, user?.client_email, user?.owner_email);
  const fullName = [user?.first_name, user?.last_name]
    .filter((part) => typeof part === "string" && part.trim().length > 0)
    .join(" ")
    .trim();

  if (email && fullName) return `${email} (${fullName})`;
  return email || fullName || fallback;
};

const formatResourceLabel = (item: any): string => {
  const explicitLabel = pickText(item?.resource_label, item?.inn_label);
  if (explicitLabel) return explicitLabel;

  const type = String(item?.resource_type || item?.reservation_type || "").toLowerCase();
  const innName = pickText(item?.inn_name, item?.name);
  const roomNumber = pickText(item?.room_number);
  const vehicleDesc = [pickText(item?.brand, item?.vehicle_brand), pickText(item?.model, item?.vehicle_model)]
    .filter(Boolean)
    .join(" ");
  const plate = pickText(item?.registration_plate, item?.vehicle_plate);

  if (type === "room") {
    const roomPart = roomNumber ? `Habitación ${roomNumber}` : pickText(item?.type, item?.room_type) || "Habitación";
    return innName ? `${roomPart} — ${innName}` : roomPart;
  }

  if (type === "vehicle") {
    const base = vehicleDesc || pickText(item?.type) || "Vehículo";
    const withPlate = plate ? `${base} [${plate}]` : base;
    return innName ? `${withPlate} — ${innName}` : withPlate;
  }

  return innName || pickText(item?.type) || "Bien";
};

export default function AdministrationScreen() {
  const [activeSection, setActiveSection] = useState<SectionTab>("reservations");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Reservaciones
  const [reservations, setReservations] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<ReservationStatusFilter>("ALL");

  // Usuarios y bienes del usuario seleccionado
  const [users, setUsers] = useState<any[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [userResources, setUserResources] = useState<any[]>([]);
  const [resourceTypeFilter, setResourceTypeFilter] = useState<ResourceTypeFilter>("all");

  // Auditoría
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const loadReservations = useCallback(async (filter: ReservationStatusFilter) => {
    setLoading(true);
    setFeedback(null);
    try {
      const params = filter === "ALL" ? undefined : { status: filter };
      const response = await api.get("/admin/reservations", { params });
      const list = Array.isArray(response.data?.data) ? response.data.data : [];
      setReservations(list);
    } catch (error) {
      console.error("Error cargando reservaciones:", error);
      setFeedback("No se pudieron cargar las reservaciones.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadUsers = useCallback(async (role: string) => {
    setLoading(true);
    setFeedback(null);
    try {
      const params = role === "all" ? undefined : { profileType: role };
      const response = await api.get("/admin/users", { params });
      const list = Array.isArray(response.data?.data) ? response.data.data : [];
      setUsers(list);
    } catch (error) {
      console.error("Error cargando usuarios:", error);
      setFeedback("No se pudieron cargar los usuarios.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadUserResources = useCallback(
    async (userId: number, typeFilter: ResourceTypeFilter) => {
      setLoading(true);
      setFeedback(null);
      try {
        const params: Record<string, string | number> = { userId };
        if (typeFilter !== "all") {
          params.type = typeFilter;
        }
        const response = await api.get("/admin/resources", { params });
        const payload = response.data?.data;

        if (Array.isArray(payload)) {
          setUserResources(payload);
        } else if (payload && typeof payload === "object") {
          const combined = [
            ...(Array.isArray(payload.inns) ? payload.inns : []),
            ...(Array.isArray(payload.rooms) ? payload.rooms : []),
            ...(Array.isArray(payload.vehicles) ? payload.vehicles : []),
          ];
          setUserResources(combined);
        } else {
          setUserResources([]);
        }
      } catch (error) {
        console.error("Error cargando bienes del usuario:", error);
        setFeedback("No se pudieron cargar los bienes del usuario.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const loadAuditLogs = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const response = await api.get("/admin/audit-logs");
      const list = Array.isArray(response.data?.data) ? response.data.data : [];
      setAuditLogs(list);
    } catch (error) {
      console.error("Error cargando auditoría:", error);
      setFeedback("No se pudieron cargar los registros de auditoría.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeSection === "reservations") {
      loadReservations(statusFilter);
    } else if (activeSection === "users") {
      loadUsers(roleFilter);
    } else if (activeSection === "audit") {
      loadAuditLogs();
    }
  }, [activeSection, statusFilter, roleFilter, loadReservations, loadUsers, loadAuditLogs]);

  useEffect(() => {
    if (selectedUser?.id) {
      loadUserResources(Number(selectedUser.id), resourceTypeFilter);
    } else {
      setUserResources([]);
    }
  }, [selectedUser, resourceTypeFilter, loadUserResources]);

  const handleReservationStatusChange = async (
    reservationId: number,
    nextStatus: "Confirmed" | "Cancelled" | "Pending"
  ) => {
    setSubmitting(true);
    setFeedback(null);
    try {
      await api.patch(`/admin/reservations/${reservationId}/status`, {
        status: nextStatus,
      });
      setFeedback(`Reservación #${reservationId} actualizada a ${nextStatus}.`);
      await loadReservations(statusFilter);
    } catch (error) {
      console.error("Error actualizando reservación:", error);
      setFeedback("Error al cambiar el estado de la reservación.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleUserBlock = async (user: any) => {
    const isCurrentlyBlocked = Number(user.block) === 1;
    const userDisplay = pickText(user.email) || [user.first_name, user.last_name].filter(Boolean).join(" ") || "usuario";
    setSubmitting(true);
    setFeedback(null);
    try {
      await api.patch(`/admin/users/${user.id}/block`, {
        blocked: !isCurrentlyBlocked,
      });
      const updatedUser = { ...user, block: !isCurrentlyBlocked ? 1 : 0 };
      setSelectedUser(updatedUser);
      setFeedback(
        !isCurrentlyBlocked
          ? `Usuario ${userDisplay} suspendido.`
          : `Usuario ${userDisplay} reactivado.`
      );
      await loadUsers(roleFilter);
    } catch (error) {
      console.error("Error actualizando bloqueo de usuario:", error);
      setFeedback("No se pudo actualizar el estado de bloqueo del usuario.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleResourceBlock = async (resource: any) => {
    const resourceType = String(resource.resource_type || "").toLowerCase();
    const isCurrentlyBlocked = Number(resource.block) === 1;
    const resourceDisplay = formatResourceLabel(resource);
    setSubmitting(true);
    setFeedback(null);
    try {
      await api.patch(`/admin/resources/${resourceType}/${resource.id}/block`, {
        blocked: !isCurrentlyBlocked,
      });
      setFeedback(
        !isCurrentlyBlocked
          ? `${resourceDisplay} bloqueado.`
          : `${resourceDisplay} desbloqueado.`
      );
      if (selectedUser?.id) {
        await loadUserResources(Number(selectedUser.id), resourceTypeFilter);
      }
    } catch (error) {
      console.error("Error actualizando bloqueo del bien:", error);
      setFeedback("No se pudo actualizar la disponibilidad del bien.");
    } finally {
      setSubmitting(false);
    }
  };

  const roleOptions = ["all", "turista", "posadero", "administrador"];
  const statusOptions: ReservationStatusFilter[] = [
    "ALL",
    "Pending",
    "Confirmed",
    "Cancelled",
  ];
  const resourceTypes: ResourceTypeFilter[] = ["all", "inn", "room", "vehicle"];

  return (
    <View style={AdminStyles.container}>
      <Text style={AdminStyles.headerTitle}>Administración</Text>
      <Text style={AdminStyles.subtitle}>
        Panel de moderación de reservaciones, usuarios, bienes y auditoría.
      </Text>

      {/* Subpanel compacto de opciones */}
      <View style={AdminStyles.subpanelRow}>
        <Pressable
          onPress={() => {
            setSelectedUser(null);
            setActiveSection("reservations");
          }}
          style={
            activeSection === "reservations"
              ? PressableStyles.FilterChipsS
              : AdminStyles.secondaryAction
          }
        >
          <Text style={AdminStyles.actionTextDark}>Reservaciones</Text>
        </Pressable>

        <Pressable
          onPress={() => setActiveSection("users")}
          style={
            activeSection === "users"
              ? PressableStyles.FilterChipsS
              : AdminStyles.secondaryAction
          }
        >
          <Text style={AdminStyles.actionTextDark}>Usuarios</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            setSelectedUser(null);
            setActiveSection("audit");
          }}
          style={
            activeSection === "audit"
              ? PressableStyles.FilterChipsS
              : AdminStyles.secondaryAction
          }
        >
          <Text style={AdminStyles.actionTextDark}>Auditoría</Text>
        </Pressable>
      </View>

      {feedback && <Text style={AdminStyles.cardMeta}>{feedback}</Text>}
      {(loading || submitting) && (
        <ActivityIndicator size="small" color={Colors.primary} />
      )}

      <ScrollView
        contentContainerStyle={AdminStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. GESTIÓN DE RESERVACIONES */}
        {activeSection === "reservations" && (
          <View>
            <View style={AdminStyles.filterRow}>
              {statusOptions.map((st) => (
                <Pressable
                  key={st}
                  onPress={() => setStatusFilter(st)}
                  style={
                    statusFilter === st
                      ? PressableStyles.FilterChipsS
                      : AdminStyles.secondaryAction
                  }
                >
                  <Text style={AdminStyles.actionTextDark}>{st}</Text>
                </Pressable>
              ))}
            </View>

            {reservations.map((item) => {
              const clientDisplay =
                pickText(item.client_email, item.user_email, item.email) ||
                [item.client_first_name, item.client_last_name].filter(Boolean).join(" ") ||
                "Correo no disponible";
              const ownerDisplay =
                pickText(item.owner_email, item.inn_email) ||
                [item.owner_first_name, item.owner_last_name].filter(Boolean).join(" ") ||
                "Sin asignar";
              const resourceDisplay = formatResourceLabel(item);

              return (
                <View key={`res-${item.id}`} style={AdminStyles.card}>
                  <Text style={AdminStyles.cardTitle}>
                    Reserva #{item.id} — {item.status}
                  </Text>
                  <Text style={AdminStyles.cardMeta}>
                    Usuario: {clientDisplay} | Bien: {resourceDisplay}
                  </Text>
                  <Text style={AdminStyles.cardMeta}>
                    Posadero: {ownerDisplay}
                  </Text>

                  <View style={AdminStyles.actionRow}>
                    <Pressable
                      disabled={submitting}
                      onPress={() => handleReservationStatusChange(Number(item.id), "Confirmed")}
                      style={AdminStyles.primaryAction}
                    >
                      <Text style={AdminStyles.actionText}>Confirmar</Text>
                    </Pressable>

                    <Pressable
                      disabled={submitting}
                      onPress={() => handleReservationStatusChange(Number(item.id), "Cancelled")}
                      style={AdminStyles.dangerAction}
                    >
                      <Text style={AdminStyles.actionTextDark}>Cancelar</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}

            {!loading && reservations.length === 0 && (
              <Text style={AdminStyles.cardMeta}>
                No hay reservaciones para el filtro seleccionado.
              </Text>
            )}
          </View>
        )}

        {/* 2. GESTIÓN DE USUARIOS + FICHA + BIENES ASOCIADOS */}
        {activeSection === "users" && (
          <View>
            <View style={AdminStyles.filterRow}>
              {roleOptions.map((role) => (
                <Pressable
                  key={role}
                  onPress={() => setRoleFilter(role)}
                  style={
                    roleFilter === role
                      ? PressableStyles.FilterChipsS
                      : AdminStyles.secondaryAction
                  }
                >
                  <Text style={AdminStyles.actionTextDark}>{role}</Text>
                </Pressable>
              ))}
            </View>

            {/* Ficha de detalle del usuario seleccionado */}
            {selectedUser && (
              <View style={AdminStyles.cardSelected}>
                <Text style={AdminStyles.cardTitle}>
                  {formatUserLabel(selectedUser, "Detalle de usuario")}
                </Text>
                <Text style={AdminStyles.cardMeta}>
                  Nombre: {[selectedUser.first_name, selectedUser.last_name].filter(Boolean).join(" ") || "Sin nombre"}
                </Text>
                <Text style={AdminStyles.cardMeta}>
                  Correo: {pickText(selectedUser.email) || "Sin correo"}
                </Text>
                <Text style={AdminStyles.cardMeta}>
                  Rol: {selectedUser.profile_type || "N/A"} | Estado:{" "}
                  {Number(selectedUser.block) === 1 ? "Suspendido" : "Activo"}
                </Text>

                <View style={AdminStyles.actionRow}>
                  <Pressable
                    disabled={submitting}
                    onPress={() => handleToggleUserBlock(selectedUser)}
                    style={
                      Number(selectedUser.block) === 1
                        ? AdminStyles.primaryAction
                        : AdminStyles.dangerAction
                    }
                  >
                    <Text
                      style={
                        Number(selectedUser.block) === 1
                          ? AdminStyles.actionText
                          : AdminStyles.actionTextDark
                      }
                    >
                      {Number(selectedUser.block) === 1
                        ? "Desbloquear usuario"
                        : "Suspender usuario"}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setSelectedUser(null)}
                    style={AdminStyles.secondaryAction}
                  >
                    <Text style={AdminStyles.actionTextDark}>Cerrar ficha</Text>
                  </Pressable>
                </View>

                {/* Bienes asociados al usuario seleccionado */}
                <Text style={AdminStyles.cardTitle}>
                  Bienes asociados ({pickText(selectedUser.email) || formatUserLabel(selectedUser, "Usuario")})
                </Text>

                <View style={AdminStyles.filterRow}>
                  {resourceTypes.map((rType) => (
                    <Pressable
                      key={rType}
                      onPress={() => setResourceTypeFilter(rType)}
                      style={
                        resourceTypeFilter === rType
                          ? PressableStyles.FilterChipsS
                          : AdminStyles.secondaryAction
                      }
                    >
                      <Text style={AdminStyles.actionTextDark}>{rType}</Text>
                    </Pressable>
                  ))}
                </View>

                {userResources.map((resItem) => {
                  const isBlocked = Number(resItem.block) === 1;
                  const isCascadeBlocked = Boolean(resItem.inherited_block);
                  const ownerEmail = pickText(resItem.owner_email, selectedUser.email);
                  return (
                    <View
                      key={`${resItem.resource_type}-${resItem.id}`}
                      style={AdminStyles.card}
                    >
                      <Text style={AdminStyles.cardTitle}>
                        {formatResourceLabel(resItem)}
                      </Text>
                      <Text style={AdminStyles.cardMeta}>
                        Tipo: {resItem.resource_type || "bien"}
                        {ownerEmail ? ` | Correo: ${ownerEmail}` : ""}
                      </Text>
                      <View style={AdminStyles.badgeRow}>
                        <Text
                          style={
                            isBlocked || isCascadeBlocked
                              ? AdminStyles.badgeBlocked
                              : AdminStyles.badge
                          }
                        >
                          {isBlocked
                            ? "Bloqueado"
                            : isCascadeBlocked
                              ? "Bloqueado en cascada"
                              : "Disponible"}
                        </Text>
                      </View>

                      <Pressable
                        disabled={submitting}
                        onPress={() => handleToggleResourceBlock(resItem)}
                        style={
                          isBlocked
                            ? AdminStyles.primaryAction
                            : AdminStyles.dangerAction
                        }
                      >
                        <Text
                          style={
                            isBlocked
                              ? AdminStyles.actionText
                              : AdminStyles.actionTextDark
                          }
                        >
                          {isBlocked ? "Desbloquear bien" : "Bloquear bien"}
                        </Text>
                      </Pressable>
                    </View>
                  );
                })}

                {!loading && userResources.length === 0 && (
                  <Text style={AdminStyles.cardMeta}>
                    Este usuario no tiene bienes registrados con este filtro.
                  </Text>
                )}
              </View>
            )}

            {/* Listado de usuarios */}
            {users.map((usr) => (
              <Pressable
                key={`usr-${usr.id}`}
                onPress={() => setSelectedUser(usr)}
                style={AdminStyles.card}
              >
                <Text style={AdminStyles.cardTitle}>
                  {pickText(usr.email) || [usr.first_name, usr.last_name].filter(Boolean).join(" ") || "Usuario"}
                </Text>
                <Text style={AdminStyles.cardMeta}>
                  {[usr.first_name, usr.last_name].filter(Boolean).join(" ") || "Sin nombre"}
                </Text>
                <Text style={AdminStyles.cardMeta}>
                  Rol: {usr.profile_type || "N/A"} |{" "}
                  {Number(usr.block) === 1 ? "Suspendido" : "Activo"}
                </Text>
              </Pressable>
            ))}

            {!loading && users.length === 0 && (
              <Text style={AdminStyles.cardMeta}>
                No hay usuarios para el rol seleccionado.
              </Text>
            )}
          </View>
        )}

        {/* 3. AUDITORÍA */}
        {activeSection === "audit" && (
          <View>
            {auditLogs.map((log, idx) => {
              const actorDisplay =
                pickText(log.actor_email, log.user_email, log.email) ||
                "Responsable sin correo";
              const targetDisplay =
                pickText(log.affected_label, log.target_label) ||
                pickText(log.table_name, log.tableName) ||
                "registro";

              return (
                <View key={`log-${log.id ?? idx}`} style={AdminStyles.card}>
                  <Text style={AdminStyles.cardTitle}>
                    {log.action || "ACCIÓN"} — {targetDisplay}
                  </Text>
                  <Text style={AdminStyles.cardMeta}>
                    Responsable: {actorDisplay} | Tabla: {pickText(log.table_name, log.tableName) || "N/A"}
                  </Text>
                </View>
              );
            })}

            {!loading && auditLogs.length === 0 && (
              <Text style={AdminStyles.cardMeta}>
                No hay registros de auditoría disponibles.
              </Text>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}