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
import { FileText, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { T__4 as Consultation } from "../backend";
import ConfirmDialog from "../components/ConfirmDialog";
import Modal from "../components/Modal";
import {
  useAppointments,
  useConsultations,
  useCreateConsultation,
  useDeleteConsultation,
  usePatients,
  useUpdateConsultation,
} from "../hooks/useQueries";
import { dateStrToNs, nsToDateStr, nsToInputDate, todayNs } from "../types";
import type { Page } from "../types";

interface ConsultationsProps {
  onNavigate: (page: Page) => void;
}

function emptyForm() {
  return {
    patientId: "",
    patientName: "",
    doctorName: "Dr. Ashish R. Barote",
    appointmentId: "",
    date: "",
    chiefComplaint: "",
    diagnosis: "",
    treatment: "",
    notes: "",
  };
}

export default function Consultations({ onNavigate }: ConsultationsProps) {
  const { data: consultations = [], isLoading } = useConsultations();
  const { data: patients = [] } = usePatients();
  const { data: appointments = [] } = useAppointments();
  const createMut = useCreateConsultation();
  const updateMut = useUpdateConsultation();
  const deleteMut = useDeleteConsultation();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingConsult, setEditingConsult] = useState<Consultation | null>(
    null,
  );
  const [form, setForm] = useState(emptyForm());
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [viewConsult, setViewConsult] = useState<Consultation | null>(null);

  const filtered = consultations.filter(
    (c) =>
      c.patientName.toLowerCase().includes(search.toLowerCase()) ||
      c.doctorName.toLowerCase().includes(search.toLowerCase()),
  );

  function openAdd() {
    setEditingConsult(null);
    setForm(emptyForm());
    setModalOpen(true);
  }

  function openEdit(c: Consultation) {
    setEditingConsult(c);
    setForm({
      patientId: String(c.patientId),
      patientName: c.patientName,
      doctorName: c.doctorName,
      appointmentId: String(c.appointmentId),
      date: nsToInputDate(c.date),
      chiefComplaint: c.chiefComplaint,
      diagnosis: c.diagnosis,
      treatment: c.treatment,
      notes: c.notes,
    });
    setModalOpen(true);
  }

  function handlePatientSelect(patientId: string) {
    const p = patients.find((pt) => String(pt.id) === patientId);
    setForm({ ...form, patientId, patientName: p?.name ?? "" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.patientName.trim() || !form.chiefComplaint.trim()) {
      toast.error("Patient and chief complaint are required.");
      return;
    }
    const payload: Consultation = {
      id: editingConsult?.id ?? BigInt(0),
      patientId: form.patientId ? BigInt(form.patientId) : BigInt(0),
      patientName: form.patientName.trim(),
      doctorName: form.doctorName.trim(),
      appointmentId: form.appointmentId
        ? BigInt(form.appointmentId)
        : BigInt(0),
      date: form.date ? dateStrToNs(form.date) : todayNs(),
      chiefComplaint: form.chiefComplaint.trim(),
      diagnosis: form.diagnosis.trim(),
      treatment: form.treatment.trim(),
      notes: form.notes.trim(),
    };
    try {
      if (editingConsult) {
        await updateMut.mutateAsync({ id: editingConsult.id, data: payload });
        toast.success("Consultation updated.");
      } else {
        await createMut.mutateAsync(payload);
        toast.success("Consultation saved.");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save consultation.");
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteMut.mutateAsync(deleteId);
      toast.success("Consultation deleted.");
      setDeleteId(null);
    } catch {
      toast.error("Failed to delete.");
    }
  }

  return (
    <div data-ocid="consultations.page">
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            data-ocid="consultations.search_input"
            placeholder="Search consultations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
        <Button
          data-ocid="consultations.add_button"
          onClick={openAdd}
          className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a] h-9 text-sm gap-2"
        >
          <Plus className="h-4 w-4" /> New Consultation
        </Button>
      </div>

      {isLoading ? (
        <div data-ocid="consultations.loading_state" className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          data-ocid="consultations.empty_state"
          className="text-center py-16 text-muted-foreground"
        >
          <p className="text-sm">No consultations found.</p>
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
                    Chief Complaint
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">
                    Diagnosis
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
                {filtered.map((c, idx) => (
                  <tr
                    key={String(c.id)}
                    data-ocid={`consultations.item.${idx + 1}`}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-3 font-medium">
                      <button
                        type="button"
                        className="hover:text-pink-600"
                        onClick={() => setViewConsult(c)}
                      >
                        {c.patientName}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                      {c.doctorName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell max-w-[160px] truncate">
                      {c.chiefComplaint}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell max-w-[160px] truncate">
                      {c.diagnosis}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {nsToDateStr(c.date)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          data-ocid={`consultations.prescription.${idx + 1}`}
                          title="Create Prescription"
                          onClick={() => {
                            onNavigate("prescriptions");
                          }}
                          className="p-1.5 rounded hover:bg-blue-50 text-blue-500 text-xs font-medium"
                        >
                          <FileText className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`consultations.edit_button.${idx + 1}`}
                          onClick={() => openEdit(c)}
                          className="p-1.5 rounded hover:bg-muted"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`consultations.delete_button.${idx + 1}`}
                          onClick={() => setDeleteId(c.id)}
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

      {/* View modal */}
      <Modal
        open={!!viewConsult}
        onClose={() => setViewConsult(null)}
        title="Consultation Details"
        size="lg"
      >
        {viewConsult && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Patient", viewConsult.patientName],
                ["Doctor", viewConsult.doctorName],
                ["Date", nsToDateStr(viewConsult.date)],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-xs text-muted-foreground">{k}</p>
                  <p className="text-sm font-medium">{v}</p>
                </div>
              ))}
            </div>
            {[
              ["Chief Complaint", viewConsult.chiefComplaint],
              ["Diagnosis", viewConsult.diagnosis],
              ["Treatment", viewConsult.treatment],
              ["Notes", viewConsult.notes],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="border rounded-lg p-3">
                  <p className="text-xs font-semibold text-muted-foreground mb-1">
                    {k}
                  </p>
                  <p className="text-sm">{v}</p>
                </div>
              ))}
            <Button
              className="w-full bg-[#3A3A3A] text-white"
              onClick={() => {
                setViewConsult(null);
                onNavigate("prescriptions");
              }}
            >
              Create Prescription for this Patient
            </Button>
          </div>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingConsult ? "Edit Consultation" : "New Consultation"}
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
                <SelectTrigger data-ocid="consultations.patient.select">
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
                  placeholder="Or enter patient name"
                />
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-doctor">Doctor</Label>
              <Input
                id="c-doctor"
                data-ocid="consultations.doctor.input"
                value={form.doctorName}
                onChange={(e) =>
                  setForm({ ...form, doctorName: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-date">Date</Label>
              <Input
                id="c-date"
                data-ocid="consultations.date.input"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Appointment</Label>
              <Select
                value={form.appointmentId}
                onValueChange={(v) => setForm({ ...form, appointmentId: v })}
              >
                <SelectTrigger data-ocid="consultations.appointment.select">
                  <SelectValue placeholder="Link appointment (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">No appointment</SelectItem>
                  {appointments.map((a) => (
                    <SelectItem key={String(a.id)} value={String(a.id)}>
                      {a.patientName} — {nsToDateStr(a.date)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-complaint">Chief Complaint *</Label>
            <Input
              id="c-complaint"
              data-ocid="consultations.complaint.input"
              value={form.chiefComplaint}
              onChange={(e) =>
                setForm({ ...form, chiefComplaint: e.target.value })
              }
              placeholder="Main complaint"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-diagnosis">Diagnosis</Label>
            <Textarea
              id="c-diagnosis"
              data-ocid="consultations.diagnosis.textarea"
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              rows={2}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-treatment">Treatment Plan</Label>
            <Textarea
              id="c-treatment"
              data-ocid="consultations.treatment.textarea"
              value={form.treatment}
              onChange={(e) => setForm({ ...form, treatment: e.target.value })}
              rows={2}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-notes">Notes</Label>
            <Textarea
              id="c-notes"
              data-ocid="consultations.notes.textarea"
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
              data-ocid="consultations.submit_button"
              type="submit"
              className="flex-1 bg-[#3A3A3A] text-white"
              disabled={createMut.isPending || updateMut.isPending}
            >
              {createMut.isPending || updateMut.isPending
                ? "Saving..."
                : editingConsult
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
