// Resumen: Define la interfaz base BaseResourceData con los campos comunes de inventario (id, descripción, galería, estado y bloqueo) y el tipo ElementVariant para las variantes visuales.
export type ElementVariant = "full" | "minimal";

export interface BaseResourceData {
  id: number;
  description: string;
  image_url?: string;
  images?: string[];
  status: number | string;
  block: number;
}