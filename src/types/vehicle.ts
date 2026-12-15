// Resumen: Extiende BaseResourceData para tipar los campos propios de un vehículo en VehicleData, usando el arreglo images heredado para la galería.
import { BaseResourceData } from "./base-resource";

export interface VehicleData extends BaseResourceData {
  inn_id: number;
  type: string;
  brand: string;
  price: number;
  capacity: number;
  year: number;
  model: string;
  registration_plate: string;
  created_at: string;
  updated_at: string;
}