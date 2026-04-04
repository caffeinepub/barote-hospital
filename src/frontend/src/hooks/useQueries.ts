import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  T__6 as Appointment,
  T__5 as Bill,
  T__4 as Consultation,
  T__3 as LabOrder,
  T__9 as MedicineCatalogItem,
  T__8 as MedicineCategory,
  T__7 as ModelPrescription,
  T__2 as Patient,
  T as Prescription,
} from "../backend";
import { loadFromCache, saveToCache } from "../utils/offlineCache";
import { useActor } from "./useActor";

// --- Patients ---
export function usePatients() {
  const { actor, isFetching } = useActor();
  return useQuery<Patient[]>({
    queryKey: ["patients"],
    queryFn: async () => {
      if (!actor) return loadFromCache<Patient[]>("patients") ?? [];
      const data = await actor.getAllPatients();
      saveToCache("patients", data);
      return data;
    },
    enabled: !!actor && !isFetching,
    placeholderData: () => loadFromCache<Patient[]>("patients") ?? undefined,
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
      if (!actor) return loadFromCache<Appointment[]>("appointments") ?? [];
      const data = await actor.getAllAppointments();
      saveToCache("appointments", data);
      return data;
    },
    enabled: !!actor && !isFetching,
    placeholderData: () =>
      loadFromCache<Appointment[]>("appointments") ?? undefined,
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
      if (!actor) return loadFromCache<Consultation[]>("consultations") ?? [];
      const data = await actor.getAllConsultations();
      saveToCache("consultations", data);
      return data;
    },
    enabled: !!actor && !isFetching,
    placeholderData: () =>
      loadFromCache<Consultation[]>("consultations") ?? undefined,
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
      if (!actor) return loadFromCache<Prescription[]>("prescriptions") ?? [];
      const data = await actor.getAllPrescriptions();
      saveToCache("prescriptions", data);
      return data;
    },
    enabled: !!actor && !isFetching,
    placeholderData: () =>
      loadFromCache<Prescription[]>("prescriptions") ?? undefined,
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
      if (!actor) return loadFromCache<LabOrder[]>("laborders") ?? [];
      const data = await actor.getAllLabOrders();
      saveToCache("laborders", data);
      return data;
    },
    enabled: !!actor && !isFetching,
    placeholderData: () => loadFromCache<LabOrder[]>("laborders") ?? undefined,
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
      if (!actor) return loadFromCache<Bill[]>("bills") ?? [];
      const data = await actor.getAllBills();
      saveToCache("bills", data);
      return data;
    },
    enabled: !!actor && !isFetching,
    placeholderData: () => loadFromCache<Bill[]>("bills") ?? undefined,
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
type DashboardStats = {
  totalPatients: bigint;
  todaysAppointments: bigint;
  pendingAppointments: bigint;
  totalRevenue: number;
};

export function useDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery<DashboardStats>({
    queryKey: ["dashboard"],
    queryFn: async () => {
      if (!actor) {
        return (
          loadFromCache<DashboardStats>("dashboard") ?? {
            totalPatients: BigInt(0),
            todaysAppointments: BigInt(0),
            pendingAppointments: BigInt(0),
            totalRevenue: 0,
          }
        );
      }
      const data = await actor.getDashboardStats();
      saveToCache("dashboard", data);
      return data;
    },
    enabled: !!actor && !isFetching,
    placeholderData: () =>
      loadFromCache<DashboardStats>("dashboard") ?? undefined,
  });
}

// --- Medicine Categories ---
export function useMedicineCategories() {
  const { actor, isFetching } = useActor();
  return useQuery<MedicineCategory[]>({
    queryKey: ["medicineCategories"],
    queryFn: async () => {
      if (!actor)
        return loadFromCache<MedicineCategory[]>("medicineCategories") ?? [];
      const data = await actor.getAllMedicineCategories();
      saveToCache("medicineCategories", data);
      return data;
    },
    enabled: !!actor && !isFetching,
    placeholderData: () =>
      loadFromCache<MedicineCategory[]>("medicineCategories") ?? undefined,
  });
}

export function useCreateMedicineCategory() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => actor!.createMedicineCategory(name),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["medicineCategories"] }),
  });
}

export function useUpdateMedicineCategory() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: bigint; name: string }) =>
      actor!.updateMedicineCategory(id, name),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["medicineCategories"] });
      qc.invalidateQueries({ queryKey: ["medicineCatalogItems"] });
    },
  });
}

export function useDeleteMedicineCategory() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteMedicineCategory(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["medicineCategories"] });
      qc.invalidateQueries({ queryKey: ["medicineCatalogItems"] });
    },
  });
}

// --- Medicine Catalog Items ---
export function useMedicineCatalogItems() {
  const { actor, isFetching } = useActor();
  return useQuery<MedicineCatalogItem[]>({
    queryKey: ["medicineCatalogItems"],
    queryFn: async () => {
      if (!actor)
        return (
          loadFromCache<MedicineCatalogItem[]>("medicineCatalogItems") ?? []
        );
      const data = await actor.getAllMedicineCatalogItems();
      saveToCache("medicineCatalogItems", data);
      return data;
    },
    enabled: !!actor && !isFetching,
    placeholderData: () =>
      loadFromCache<MedicineCatalogItem[]>("medicineCatalogItems") ?? undefined,
  });
}

export function useCreateMedicineCatalogItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (item: {
      categoryId: bigint;
      defaultDosage: string;
      name: string;
    }) => actor!.createMedicineCatalogItem(item),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["medicineCatalogItems"] }),
  });
}

export function useUpdateMedicineCatalogItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      item,
    }: {
      id: bigint;
      item: { categoryId: bigint; defaultDosage: string; name: string };
    }) => actor!.updateMedicineCatalogItem(id, item),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["medicineCatalogItems"] }),
  });
}

export function useDeleteMedicineCatalogItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteMedicineCatalogItem(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["medicineCatalogItems"] }),
  });
}

// --- Model Prescriptions ---
export function useModelPrescriptions() {
  const { actor, isFetching } = useActor();
  return useQuery<ModelPrescription[]>({
    queryKey: ["modelPrescriptions"],
    queryFn: async () => {
      if (!actor)
        return loadFromCache<ModelPrescription[]>("modelPrescriptions") ?? [];
      const data = await actor.getAllModelPrescriptions();
      saveToCache("modelPrescriptions", data);
      return data;
    },
    enabled: !!actor && !isFetching,
    placeholderData: () =>
      loadFromCache<ModelPrescription[]>("modelPrescriptions") ?? undefined,
  });
}

export function useCreateModelPrescription() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (model: {
      name: string;
      notes: string;
      doctorName: string;
      medicines: Array<{ name: string; dosage: string; quantity: bigint }>;
    }) => actor!.createModelPrescription(model),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["modelPrescriptions"] }),
  });
}

export function useUpdateModelPrescription() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      model,
    }: {
      id: bigint;
      model: {
        name: string;
        notes: string;
        doctorName: string;
        medicines: Array<{ name: string; dosage: string; quantity: bigint }>;
      };
    }) => actor!.updateModelPrescription(id, model),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["modelPrescriptions"] }),
  });
}

export function useDeleteModelPrescription() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteModelPrescription(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["modelPrescriptions"] }),
  });
}
