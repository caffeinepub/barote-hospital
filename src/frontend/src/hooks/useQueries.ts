import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  T__6 as Appointment,
  T__5 as Bill,
  T__4 as Consultation,
  T__3 as LabOrder,
  T__2 as Patient,
  T as Prescription,
} from "../backend";
import { useActor } from "./useActor";

// --- Patients ---
export function usePatients() {
  const { actor, isFetching } = useActor();
  return useQuery<Patient[]>({
    queryKey: ["patients"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPatients();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreatePatient() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: Patient) => actor!.createPatient(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["patients"] }),
  });
}

export function useUpdatePatient() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: bigint; data: Patient }) =>
      actor!.updatePatient(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["patients"] }),
  });
}

export function useDeletePatient() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deletePatient(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["patients"] }),
  });
}

// --- Appointments ---
export function useAppointments() {
  const { actor, isFetching } = useActor();
  return useQuery<Appointment[]>({
    queryKey: ["appointments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAppointments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateAppointment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (a: Appointment) => actor!.createAppointment(a),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  });
}

export function useUpdateAppointment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: bigint; data: Appointment }) =>
      actor!.updateAppointment(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  });
}

export function useDeleteAppointment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteAppointment(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  });
}

// --- Consultations ---
export function useConsultations() {
  const { actor, isFetching } = useActor();
  return useQuery<Consultation[]>({
    queryKey: ["consultations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllConsultations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateConsultation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (c: Consultation) => actor!.createConsultation(c),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["consultations"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateConsultation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: bigint; data: Consultation }) =>
      actor!.updateConsultation(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["consultations"] }),
  });
}

export function useDeleteConsultation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteConsultation(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["consultations"] }),
  });
}

// --- Prescriptions ---
export function usePrescriptions() {
  const { actor, isFetching } = useActor();
  return useQuery<Prescription[]>({
    queryKey: ["prescriptions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPrescriptions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreatePrescription() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: Prescription) => actor!.createPrescription(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["prescriptions"] }),
  });
}

export function useUpdatePrescription() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: bigint; data: Prescription }) =>
      actor!.updatePrescription(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["prescriptions"] }),
  });
}

export function useDeletePrescription() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deletePrescription(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["prescriptions"] }),
  });
}

// --- Lab Orders ---
export function useLabOrders() {
  const { actor, isFetching } = useActor();
  return useQuery<LabOrder[]>({
    queryKey: ["laborders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllLabOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateLabOrder() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (l: LabOrder) => actor!.createLabOrder(l),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["laborders"] }),
  });
}

export function useUpdateLabOrder() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: bigint; data: LabOrder }) =>
      actor!.updateLabOrder(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["laborders"] }),
  });
}

export function useDeleteLabOrder() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteLabOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["laborders"] }),
  });
}

// --- Bills ---
export function useBills() {
  const { actor, isFetching } = useActor();
  return useQuery<Bill[]>({
    queryKey: ["bills"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBills();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateBill() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: Bill) => actor!.createBill(b),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bills"] }),
  });
}

export function useUpdateBill() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: bigint; data: Bill }) =>
      actor!.updateBill(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bills"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteBill() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteBill(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bills"] }),
  });
}

// --- Dashboard Stats ---
export function useDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      if (!actor)
        return {
          totalPatients: BigInt(0),
          todaysAppointments: BigInt(0),
          pendingAppointments: BigInt(0),
          totalRevenue: 0,
        };
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
  });
}
