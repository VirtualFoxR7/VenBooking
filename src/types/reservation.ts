// Resumen: Exporta ReservationItem y los tipos base de reservación desde types/reservation.ts para evitar errores de importación.
export type AssetType = "inn" | "room" | "vehicle";

export type PaymentMethod = "bank_transfer" | "binance" | "mobile_payment";

export type ReservationStatus = "Pending" | "Confirmed" | "Cancelled";

export interface AssetSnapshot {
    id?: number | string;
    name?: string;
    title?: string;
    type?: string;
    brand?: string;
    model?: string;
    room_number?: string;
    registration_plate?: string;
    price?: number | string;
    image_url?: string | null;
    reservation_type?: string;
}

export interface ReservationItem {
    id: number;
    reservation_type: AssetType;
    user_id: number;
    inn_id: number | null;
    room_id: number | null;
    vehicle_id: number | null;
    start_date: string;
    end_date: string;
    payment_method: PaymentMethod | string | null;
    receipt_path: string | null;
    reference_code: string | null;
    status: ReservationStatus;
    total_amount: number | string;
    created_at?: string;
    inn_name?: string;
    room_number?: string;
    vehicle_label?: string;
    guest_name?: string;
    guest_email?: string;
}