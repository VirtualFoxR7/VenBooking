// Resumen: Extiende BaseResourceData para tipar los campos propios de una habitación en RoomData, usando el arreglo images heredado para la galería.
import { BaseResourceData } from "./base-resource";

export interface RoomData extends BaseResourceData {
  room_number: string;
  type: string;
  quality: string;
  price: number;
  capacity: number;
  inn_id: number;
}