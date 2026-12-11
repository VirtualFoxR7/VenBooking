export type ToggleableResourceKind = "inn" | "room" | "vehicle";

export const pickText = (...values: unknown[]): string | null => {
  for (const val of values) {
    if (typeof val === "string" && val.trim().length > 0) return val.trim();
  }
  return null;
};

export const formatFullName = (first?: unknown, last?: unknown): string =>
  [first, last].filter((p): p is string => typeof p === "string" && p.trim().length > 0).join(" ").trim();

export const isResourceAvailable = (value: unknown): boolean => Number(value) === 1;

export const resolveToggleableKind = (rawType: unknown): ToggleableResourceKind | null => {
  const normalized = String(rawType || "").trim().toLowerCase();
  return normalized === "inn" || normalized === "room" || normalized === "vehicle" ? normalized : null;
};

export const formatUserLabel = (user: any, fallback = "Usuario"): string => {
  const email = pickText(user?.email);
  const fullName = formatFullName(user?.first_name, user?.last_name);
  if (email && fullName) return `${email} (${fullName})`;
  return email || fullName || fallback;
};

export const formatResourceLabel = (item: any): string => {
  const explicitLabel = pickText(item?.resource_label);
  if (explicitLabel) return explicitLabel;

  const type = String(item?.resource_type || item?.reservation_type || "").toLowerCase();
  const innName = pickText(item?.inn_name);

  if (type === "room") {
    const roomPart = pickText(item?.room_number) ? `Habitación ${pickText(item?.room_number)}` : "Habitación";
    return innName ? `${roomPart} — ${innName}` : roomPart;
  }
  if (type === "vehicle") {
    const base = [pickText(item?.vehicle_brand), pickText(item?.vehicle_model)].filter(Boolean).join(" ") || "Vehículo";
    const plate = pickText(item?.vehicle_plate);
    const withPlate = plate ? `${base} [${plate}]` : base;
    return innName ? `${withPlate} — ${innName}` : withPlate;
  }
  return innName || "Bien";
};