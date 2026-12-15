// Resumen: Define la interfaz ElementRecord para representar posadas, habitaciones y vehículos en listados del posadero.
export interface ElementRecord {
    id: number | string;
    user_id?: number | string | null;
    inn_id?: number | string | null;
    name?: string;
    room_number?: string;
    type?: string;
    brand?: string;
    model?: string;
    registration_plate?: string;
    price?: number | string;
    status?: string | number;
    block?: number | string;
    image_url?: string | null;
}