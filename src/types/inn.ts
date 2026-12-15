// Resumen: Extiende BaseResourceData para tipar los campos propios de una posada en InnData.
import { BaseResourceData } from "./base-resource";

export interface InnData extends BaseResourceData {
  name: string;
  email: string;
  phone: string;
  user_id: number;
  quality: number;
  state: string;
  municipality: string;
  parish: string;
  category: string;
}