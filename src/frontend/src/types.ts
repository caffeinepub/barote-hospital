// Shared types that mirror backend.d.ts for convenience
export type {
  T__2 as Patient,
  T__6 as Appointment,
  T__4 as Consultation,
  T as Prescription,
  T__3 as LabOrder,
  T__5 as Bill,
  T__1 as Medicine,
  Item as BillItem,
  T__7 as ModelPrescription,
  T__8 as MedicineCategory,
  T__9 as MedicineCatalogItem,
} from "./backend";
export {
  BloodType,
  Gender,
  Status,
  Status__1 as BillStatus,
  Status__2 as AppointmentStatus,
} from "./backend";

export type Page =
  | "dashboard"
  | "patients"
  | "appointments"
  | "consultations"
  | "prescriptions"
  | "lab"
  | "billing"
  | "staff"
  | "medicineCatalog";

// Date helpers
export function nsToDate(ns: bigint): Date {
  return new Date(Number(ns) / 1_000_000);
}

export function nsToDateStr(ns: bigint): string {
  return nsToDate(ns).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function nsToTimeStr(ns: bigint): string {
  return nsToDate(ns).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function dateStrToNs(dateStr: string): bigint {
  // dateStr is YYYY-MM-DD
  return BigInt(new Date(`${dateStr}T00:00:00`).getTime()) * BigInt(1_000_000);
}

export function nsToInputDate(ns: bigint): string {
  const d = nsToDate(ns);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function todayNs(): bigint {
  return BigInt(Date.now()) * BigInt(1_000_000);
}

export function isToday(ns: bigint): boolean {
  const d = nsToDate(ns);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

// Format patient UID
export function formatUID(id: bigint | number): string {
  return `BH-${String(Number(id)).padStart(4, "0")}`;
}
