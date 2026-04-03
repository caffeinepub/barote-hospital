import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  MinusCircle,
  Pencil,
  Plus,
  PlusCircle,
  Printer,
  Search,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { T__1 as Medicine, T as Prescription } from "../backend";
import ConfirmDialog from "../components/ConfirmDialog";
import Modal from "../components/Modal";
import {
  useCreatePrescription,
  useDeletePrescription,
  usePatients,
  usePrescriptions,
  useUpdatePrescription,
} from "../hooks/useQueries";
import { dateStrToNs, nsToDateStr, nsToInputDate, todayNs } from "../types";

interface MedicineRow {
  name: string;
  dosage: string;
  quantity: string;
}

function emptyMed(): MedicineRow {
  return { name: "", dosage: "", quantity: "1" };
}

function emptyForm() {
  return {
    patientId: "",
    patientName: "",
    doctorName: "Dr. Ashish R. Barote",
    consultationId: "",
    date: "",
    nextVisitDate: "",
    notes: "",
  };
}

export default function Prescriptions() {
  const { data: prescriptions = [], isLoading } = usePrescriptions();
  const { data: patients = [] } = usePatients();
  const createMut = useCreatePrescription();
  const updateMut = useUpdatePrescription();
  const deleteMut = useDeletePrescription();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRx, setEditingRx] = useState<Prescription | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [medicines, setMedicines] = useState<MedicineRow[]>([emptyMed()]);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [printRx, setPrintRx] = useState<Prescription | null>(null);
  // printRef kept for future direct DOM printing if needed
  const printRef = useRef<HTMLDivElement>(null);

  const filtered = prescriptions.filter((p) =>
    p.patientName.toLowerCase().includes(search.toLowerCase()),
  );

  function openAdd() {
    setEditingRx(null);
    setForm(emptyForm());
    setMedicines([emptyMed()]);
    setModalOpen(true);
  }

  function openEdit(rx: Prescription) {
    setEditingRx(rx);
    setForm({
      patientId: String(rx.patientId),
      patientName: rx.patientName,
      doctorName: rx.doctorName,
      consultationId: String(rx.consultationId),
      date: nsToInputDate(rx.date),
      nextVisitDate: rx.nextVisitDate ? nsToInputDate(rx.nextVisitDate) : "",
      notes: rx.notes,
    });
    setMedicines(
      rx.medicines.map((m) => ({
        name: m.name,
        dosage: m.dosage,
        quantity: String(m.quantity),
      })),
    );
    setModalOpen(true);
  }

  function handlePatientSelect(pid: string) {
    const p = patients.find((pt) => String(pt.id) === pid);
    setForm({ ...form, patientId: pid, patientName: p?.name ?? "" });
  }

  function addMedicine() {
    setMedicines((prev) => [...prev, emptyMed()]);
  }

  function removeMedicine(i: number) {
    setMedicines((prev) => prev.filter((_, idx) => idx !== i));
  }

  function updateMed(i: number, field: keyof MedicineRow, value: string) {
    setMedicines((prev) =>
      prev.map((m, idx) => (idx === i ? { ...m, [field]: value } : m)),
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.patientName.trim()) {
      toast.error("Patient is required.");
      return;
    }
    if (medicines.some((m) => !m.name.trim())) {
      toast.error("All medicine names are required.");
      return;
    }
    const meds: Medicine[] = medicines.map((m) => ({
      name: m.name.trim(),
      dosage: m.dosage.trim(),
      quantity: BigInt(Number.parseInt(m.quantity) || 1),
    }));
    const payload: Prescription = {
      id: editingRx?.id ?? BigInt(0),
      patientId: form.patientId ? BigInt(form.patientId) : BigInt(0),
      patientName: form.patientName.trim(),
      doctorName: form.doctorName.trim(),
      consultationId: form.consultationId
        ? BigInt(form.consultationId)
        : BigInt(0),
      date: form.date ? dateStrToNs(form.date) : todayNs(),
      nextVisitDate: form.nextVisitDate
        ? dateStrToNs(form.nextVisitDate)
        : undefined,
      notes: form.notes.trim(),
      medicines: meds,
    };
    try {
      if (editingRx) {
        await updateMut.mutateAsync({ id: editingRx.id, data: payload });
        toast.success("Prescription updated.");
      } else {
        await createMut.mutateAsync(payload);
        toast.success("Prescription created.");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save prescription.");
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteMut.mutateAsync(deleteId);
      toast.success("Prescription deleted.");
      setDeleteId(null);
    } catch {
      toast.error("Failed to delete.");
    }
  }

  function handlePrint() {
    window.print();
  }

  // Print view
  if (printRx) {
    return (
      <div>
        {/* Screen header */}
        <div className="no-print flex items-center gap-3 mb-4">
          <button
            type="button"
            className="text-sm text-pink-500 hover:underline"
            onClick={() => setPrintRx(null)}
          >
            &larr; Back
          </button>
          <Button
            type="button"
            data-ocid="prescriptions.print_button"
            onClick={handlePrint}
            className="bg-[#3A3A3A] text-white gap-2"
          >
            <Printer className="h-4 w-4" /> Print Prescription
          </Button>
        </div>

        {/* Printable prescription */}
        <div
          ref={printRef}
          className="bg-white rounded-xl shadow-card max-w-2xl mx-auto p-8"
        >
          {/* Hospital header */}
          <div className="text-center border-b-2 border-pink-300 pb-4 mb-6">
            <div className="flex items-center justify-center gap-3 mb-2">
              <img
                src="/assets/generated/barote-hospital-logo.dim_200x200.png"
                alt="Barote Hospital"
                className="h-12 w-12 rounded-lg"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Barote Hospital
                </h1>
                <p className="text-sm text-pink-600 font-medium">
                  Gynecologist Hospital
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Phone: +92-300-1234567 &nbsp;|&nbsp; Address: Main Boulevard,
              Barote &nbsp;|&nbsp; Email: info@barotehospital.com
            </p>
          </div>

          {/* Prescription header */}
          <div className="flex justify-between flex-wrap gap-4 mb-6">
            <div>
              <p className="text-xs text-gray-500">Patient Name</p>
              <p className="text-base font-semibold">{printRx.patientName}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Doctor</p>
              <p className="text-base font-semibold">{printRx.doctorName}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Date</p>
              <p className="text-base font-semibold">
                {nsToDateStr(printRx.date)}
              </p>
            </div>
          </div>

          {/* Medicines table */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
              Prescription
            </h3>
            <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-pink-50">
                <tr>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">
                    #
                  </th>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">
                    Medicine Name
                  </th>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">
                    Dosage
                  </th>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">
                    Quantity
                  </th>
                </tr>
              </thead>
              <tbody>
                {printRx.medicines.map((med, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static print list
                  <tr key={i} className="border-t border-gray-100">
                    <td className="px-4 py-2 text-gray-500">{i + 1}</td>
                    <td className="px-4 py-2 font-medium">{med.name}</td>
                    <td className="px-4 py-2 text-gray-600">{med.dosage}</td>
                    <td className="px-4 py-2 text-gray-600">
                      {String(med.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Next visit */}
          {printRx.nextVisitDate && (
            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-600 font-medium">
                Next Visit Date
              </p>
              <p className="text-sm font-semibold text-blue-800">
                {nsToDateStr(printRx.nextVisitDate)}
              </p>
            </div>
          )}

          {/* Notes */}
          {printRx.notes && (
            <div className="mb-6 p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500 font-medium mb-1">Notes</p>
              <p className="text-sm">{printRx.notes}</p>
            </div>
          )}

          {/* Signature */}
          <div className="mt-10 flex justify-end">
            <div className="text-center">
              <div className="border-t-2 border-gray-400 pt-2 w-40">
                <p className="text-sm font-semibold">{printRx.doctorName}</p>
                <p className="text-xs text-gray-500">Signature &amp; Stamp</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 text-center border-t border-gray-200 pt-3">
            <p className="text-xs text-gray-400">
              This prescription is valid for 30 days from issue date. Barote
              Hospital &mdash; Gynecologist Hospital
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div data-ocid="prescriptions.page">
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            data-ocid="prescriptions.search_input"
            placeholder="Search prescriptions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
        <Button
          data-ocid="prescriptions.add_button"
          onClick={openAdd}
          className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a] h-9 text-sm gap-2"
        >
          <Plus className="h-4 w-4" /> New Prescription
        </Button>
      </div>

      {isLoading ? (
        <div data-ocid="prescriptions.loading_state" className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          data-ocid="prescriptions.empty_state"
          className="text-center py-16 text-muted-foreground"
        >
          <p className="text-sm">No prescriptions found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-card border-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
                    Patient
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell">
                    Doctor
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">
                    Medicines
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">
                    Next Visit
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
                    Date
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((rx, idx) => (
                  <tr
                    key={String(rx.id)}
                    data-ocid={`prescriptions.item.${idx + 1}`}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-3 font-medium">{rx.patientName}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                      {rx.doctorName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                      {rx.medicines.length} item(s)
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell text-xs">
                      {rx.nextVisitDate
                        ? nsToDateStr(rx.nextVisitDate)
                        : "&mdash;"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {nsToDateStr(rx.date)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          data-ocid={`prescriptions.print_button.${idx + 1}`}
                          onClick={() => setPrintRx(rx)}
                          className="p-1.5 rounded hover:bg-blue-50 text-blue-500"
                          title="Print"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`prescriptions.edit_button.${idx + 1}`}
                          onClick={() => openEdit(rx)}
                          className="p-1.5 rounded hover:bg-muted"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`prescriptions.delete_button.${idx + 1}`}
                          onClick={() => setDeleteId(rx.id)}
                          className="p-1.5 rounded hover:bg-red-50 text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRx ? "Edit Prescription" : "New Prescription"}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Patient *</Label>
              <Select
                value={form.patientId}
                onValueChange={handlePatientSelect}
              >
                <SelectTrigger data-ocid="prescriptions.patient.select">
                  <SelectValue placeholder="Select patient" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((p) => (
                    <SelectItem key={String(p.id)} value={String(p.id)}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!form.patientId && (
                <Input
                  value={form.patientName}
                  onChange={(e) =>
                    setForm({ ...form, patientName: e.target.value })
                  }
                  placeholder="Or enter name"
                />
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rx-doctor">Doctor</Label>
              <Input
                id="rx-doctor"
                data-ocid="prescriptions.doctor.input"
                value={form.doctorName}
                onChange={(e) =>
                  setForm({ ...form, doctorName: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rx-date">Date</Label>
              <Input
                id="rx-date"
                data-ocid="prescriptions.date.input"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rx-next">Next Visit Date</Label>
              <Input
                id="rx-next"
                data-ocid="prescriptions.nextvisit.input"
                type="date"
                value={form.nextVisitDate}
                onChange={(e) =>
                  setForm({ ...form, nextVisitDate: e.target.value })
                }
              />
            </div>
          </div>

          {/* Medicines */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-sm font-semibold">Medicines</Label>
              <button
                type="button"
                onClick={addMedicine}
                className="flex items-center gap-1 text-xs text-pink-600 hover:underline"
              >
                <PlusCircle className="h-3.5 w-3.5" /> Add Medicine
              </button>
            </div>
            <div className="space-y-2">
              {medicines.map((med, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: dynamic form rows indexed by position
                <div key={i} className="grid grid-cols-12 gap-2 items-start">
                  <div className="col-span-4">
                    <Input
                      data-ocid={`prescriptions.medicine_name.input.${i + 1}`}
                      placeholder="Medicine name"
                      value={med.name}
                      onChange={(e) => updateMed(i, "name", e.target.value)}
                    />
                  </div>
                  <div className="col-span-4">
                    <Input
                      data-ocid={`prescriptions.medicine_dosage.input.${i + 1}`}
                      placeholder="Dosage (e.g. 500mg BD)"
                      value={med.dosage}
                      onChange={(e) => updateMed(i, "dosage", e.target.value)}
                    />
                  </div>
                  <div className="col-span-3">
                    <Input
                      data-ocid={`prescriptions.medicine_qty.input.${i + 1}`}
                      type="number"
                      placeholder="Qty"
                      value={med.quantity}
                      onChange={(e) => updateMed(i, "quantity", e.target.value)}
                      min="1"
                    />
                  </div>
                  <div className="col-span-1 flex items-center justify-center mt-1">
                    {medicines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMedicine(i)}
                        className="text-red-400 hover:text-red-600"
                      >
                        <MinusCircle className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rx-notes">Notes</Label>
            <Textarea
              id="rx-notes"
              data-ocid="prescriptions.notes.textarea"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="prescriptions.submit_button"
              type="submit"
              className="flex-1 bg-[#3A3A3A] text-white"
              disabled={createMut.isPending || updateMut.isPending}
            >
              {createMut.isPending || updateMut.isPending
                ? "Saving..."
                : editingRx
                  ? "Update"
                  : "Save"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleteMut.isPending}
      />
    </div>
  );
}
