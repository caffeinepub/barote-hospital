import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface T__3 {
    id: bigint;
    status: Status;
    orderedDate: bigint;
    patientId: bigint;
    testName: string;
    results: string;
    orderedBy: string;
    patientName: string;
    resultDate?: bigint;
}
export interface Item {
    description: string;
    amount: number;
}
export interface T__2 {
    id: bigint;
    age: bigint;
    dob: bigint;
    bloodType: BloodType;
    contact: string;
    name: string;
    createdAt: bigint;
    medicalHistory: string;
    address: string;
    gender: Gender;
    allergies: string;
}
export interface T {
    id: bigint;
    patientId: bigint;
    date: bigint;
    consultationId: bigint;
    nextVisitDate?: bigint;
    notes: string;
    patientName: string;
    doctorName: string;
    medicines: Array<T__1>;
}
export interface T__1 {
    dosage: string;
    name: string;
    quantity: bigint;
}
export interface T__5 {
    id: bigint;
    status: Status__1;
    patientId: bigint;
    date: bigint;
    totalAmount: number;
    patientName: string;
    items: Array<Item>;
    appointmentId?: bigint;
}
export interface T__6 {
    id: bigint;
    status: Status__2;
    patientId: bigint;
    date: bigint;
    time: string;
    notes: string;
    patientName: string;
    doctorName: string;
    reason: string;
}
export interface T__4 {
    id: bigint;
    patientId: bigint;
    date: bigint;
    treatment: string;
    diagnosis: string;
    notes: string;
    patientName: string;
    doctorName: string;
    appointmentId: bigint;
    chiefComplaint: string;
}
export enum BloodType {
    abNeg = "abNeg",
    abPos = "abPos",
    aNeg = "aNeg",
    aPos = "aPos",
    bNeg = "bNeg",
    bPos = "bPos",
    oNeg = "oNeg",
    oPos = "oPos"
}
export enum Gender {
    other = "other",
    female = "female",
    male = "male"
}
export enum Status {
    completed = "completed",
    ordered = "ordered",
    processing = "processing"
}
export enum Status__1 {
    paid = "paid",
    unpaid = "unpaid"
}
export enum Status__2 {
    cancelled = "cancelled",
    pending = "pending",
    completed = "completed",
    confirmed = "confirmed"
}
export interface backendInterface {
    createAppointment(appointment: T__6): Promise<bigint>;
    createBill(bill: T__5): Promise<bigint>;
    createConsultation(consultation: T__4): Promise<bigint>;
    createLabOrder(labOrder: T__3): Promise<bigint>;
    createPatient(patient: T__2): Promise<bigint>;
    createPrescription(prescription: T): Promise<bigint>;
    deleteAppointment(id: bigint): Promise<void>;
    deleteBill(id: bigint): Promise<void>;
    deleteConsultation(id: bigint): Promise<void>;
    deleteLabOrder(id: bigint): Promise<void>;
    deletePatient(id: bigint): Promise<void>;
    deletePrescription(id: bigint): Promise<void>;
    getAllAppointments(): Promise<Array<T__6>>;
    getAllBills(): Promise<Array<T__5>>;
    getAllConsultations(): Promise<Array<T__4>>;
    getAllLabOrders(): Promise<Array<T__3>>;
    getAllPatients(): Promise<Array<T__2>>;
    getAllPrescriptions(): Promise<Array<T>>;
    getAppointment(id: bigint): Promise<T__6>;
    getAppointmentsByPatientId(patientId: bigint): Promise<Array<T__6>>;
    getBill(id: bigint): Promise<T__5>;
    getBillsByPatientId(patientId: bigint): Promise<Array<T__5>>;
    getConsultation(id: bigint): Promise<T__4>;
    getConsultationsByPatientId(patientId: bigint): Promise<Array<T__4>>;
    getDashboardStats(): Promise<{
        totalPatients: bigint;
        todaysAppointments: bigint;
        pendingAppointments: bigint;
        totalRevenue: number;
    }>;
    getLabOrder(id: bigint): Promise<T__3>;
    getLabOrdersByPatientId(patientId: bigint): Promise<Array<T__3>>;
    getPatient(id: bigint): Promise<T__2>;
    getPrescription(id: bigint): Promise<T>;
    getPrescriptionsByPatientId(patientId: bigint): Promise<Array<T>>;
    updateAppointment(id: bigint, appointment: T__6): Promise<void>;
    updateBill(id: bigint, bill: T__5): Promise<void>;
    updateConsultation(id: bigint, consultation: T__4): Promise<void>;
    updateLabOrder(id: bigint, labOrder: T__3): Promise<void>;
    updatePatient(id: bigint, patient: T__2): Promise<void>;
    updatePrescription(id: bigint, prescription: T): Promise<void>;
}
