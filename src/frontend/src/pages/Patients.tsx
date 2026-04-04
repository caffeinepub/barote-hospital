import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ChevronRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BloodType, Gender } from "../backend";
import type { T__2 as Patient } from "../backend";
import ConfirmDialog from "../components/ConfirmDialog";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import {
  useCreatePatient,
  useDeletePatient,
  usePatients,
  useUpdatePatient,
} from "../hooks/useQueries";
import {
  useAppointments,
  useBills,
  useConsultations,
  useLabOrders,
  usePrescriptions,
} from "../hooks/useQueries";
import {
  dateStrToNs,
  formatUID,
  nsToDateStr,
  nsToInputDate,
  todayNs,
} from "../types";

const BLOOD_TYPES = Object.values(BloodType);
const GENDERS = Object.values(Gender);

function bloodTypeLabel(bt: BloodType) {
  const map: Record<string, string> = {
    aPos: "A+",
    aNeg: "A-",
    bPos: "B+",
    bNeg: "B-",
    abPos: "AB+",
    abNeg: "AB-",
    oPos: "O+",
    oNeg: "O-",
  };
  return map[bt] ?? bt;
}

interface PatientFormData {
  name: string;
  age: string;
  dob: string;
  gender: Gender;
  contact: string;
  address: string;
  bloodType: BloodType;
  medicalHistory: string;
  allergies: string;
}

function emptyForm(): PatientFormData {
  return {
    name: "",
    age: "",
    dob: "",
    gender: Gender.female,
    contact: "",
    address: "",
    bloodType: BloodType.oPos,
    medicalHistory: "",
    allergies: "",
  };
}

export default function Patients() {
  const { data: patients = [], isLoading } = usePatients();
  const createMut = useCreatePatient();
  const updateMut = useUpdatePatient();
  const deleteMut = useDeletePatient();

  const { data: appointments = [] } = useAppointments();
  const { data: consultations = [] } = useConsultations();
  const { data: prescriptions = [] } = usePrescriptions();
  const { data: labOrders = [] } = useLabOrders();
  const { data: bills = [] } = useBills();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [form, setForm] = useState<PatientFormData>(emptyForm());
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [detailPatient, setDetailPatient] = useState<Patient | null>(null);

  // Search by name OR UID (e.g. "BH-0001" or "bh-1" or "0001")
  const filtered = patients.filter((p) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    if (p.name.toLowerCase().includes(q)) return true;
    const uid = formatUID(p.id).toLowerCase();
    if (uid.includes(q)) return true;
    // Also match just the numeric part
    const numPart = String(Number(p.id));
    if (numPart === q) return true;
    return false;
  });

  function openAdd() {
    setEditingPatient(null);
    setForm(emptyForm());
    setModalOpen(true);
  }

  function openEdit(p: Patient) {
    setEditingPatient(p);
    setForm({
      name: p.name,
      age: String(p.age),
      dob: nsToInputDate(p.dob),
      gender: p.gender,
      contact: p.contact,
      address: p.address,
      bloodType: p.bloodType,
      medicalHistory: p.medicalHistory,
      allergies: p.allergies,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.contact.trim()) {
      toast.error("Name and contact are required.");
      return;
    }
    const payload: Patient = {
      id: editingPatient?.id ?? BigInt(0),
      name: form.name.trim(),
      age: BigInt(Number.parseInt(form.age) || 0),
      dob: form.dob ? dateStrToNs(form.dob) : todayNs(),
      gender: form.gender,
      contact: form.contact.trim(),
      address: form.address.trim(),
      bloodType: form.bloodType,
      medicalHistory: form.medicalHistory.trim(),
      allergies: form.allergies.trim(),
      createdAt: editingPatient?.createdAt ?? todayNs(),
    };
    try {
      if (editingPatient) {
        await updateMut.mutateAsync({ id: editingPatient.id, data: payload });
        toast.success("Patient updated.");
      } else {
        await createMut.mutateAsync(payload);
        toast.success("Patient added.");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save patient.");
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteMut.mutateAsync(deleteId);
      toast.success("Patient deleted.");
      setDeleteId(null);
    } catch {
      toast.error("Failed to delete.");
    }
  }

  // Detail panel
  if (detailPatient) {
    const patientAppts = appointments.filter(
      (a) => a.patientId === detailPatient.id,
    );
    const patientConsults = consultations.filter(
      (c) => c.patientId === detailPatient.id,
    );
    const patientRx = prescriptions.filter(
      (p) => p.patientId === detailPatient.id,
    );
    const patientLabs = labOrders.filter(
      (l) => l.patientId === detailPatient.id,
    );
    const patientBills = bills.filter((b) => b.patientId === detailPatient.id);

    return (
      <div data-ocid="patients.detail.panel">
        <button
          type="button"
          className="flex items-center gap-1 text-sm text-pink-500 hover:underline mb-4"
          onClick={() => setDetailPatient(null)}
        >
          &larr; Back to Patients
        </button>
        <div className="mb-4">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl font-bold">{detailPatient.name}</h2>
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-pink-100 text-pink-700 text-xs font-bold font-mono tracking-wider">
              {formatUID(detailPatient.id)}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {String(detailPatient.age)} yrs &bull; {detailPatient.gender} &bull;{" "}
            {bloodTypeLabel(detailPatient.bloodType)} &bull;{" "}
            {detailPatient.contact}
          </p>
        </div>
        <Tabs defaultValue="overview">
          <TabsList className="mb-4 flex-wrap h-auto gap-1">
            <TabsTrigger data-ocid="patients.overview.tab" value="overview">
              Overview
            </TabsTrigger>
            <TabsTrigger
              data-ocid="patients.appointments.tab"
              value="appointments"
            >
              Appointments ({patientAppts.length})
            </TabsTrigger>
            <TabsTrigger
              data-ocid="patients.consultations.tab"
              value="consultations"
            >
              Consultations ({patientConsults.length})
            </TabsTrigger>
            <TabsTrigger
              data-ocid="patients.prescriptions.tab"
              value="prescriptions"
            >
              Prescriptions ({patientRx.length})
            </TabsTrigger>
            <TabsTrigger data-ocid="patients.lab.tab" value="lab">
              Lab Orders ({patientLabs.length})
            </TabsTrigger>
            <TabsTrigger data-ocid="patients.bills.tab" value="bills">
              Bills ({patientBills.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card className="shadow-xs border sm:col-span-2">
                <CardContent className="p-3">
                  <p className="text-xs text-muted-foreground">
                    Registration Number (UID)
                  </p>
                  <p className="text-lg font-bold font-mono text-pink-600 mt-0.5">
                    {formatUID(detailPatient.id)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Permanent ID &mdash; does not change
                  </p>
                </CardContent>
              </Card>
              {(
                [
                  ["Date of Birth", nsToDateStr(detailPatient.dob)],
                  ["Blood Type", bloodTypeLabel(detailPatient.bloodType)],
                  ["Contact", detailPatient.contact],
                  ["Address", detailPatient.address],
                ] as [string, string][]
              ).map(([k, v]) => (
                <Card key={k} className="shadow-xs border">
                  <CardContent className="p-3">
                    <p className="text-xs text-muted-foreground">{k}</p>
                    <p className="text-sm font-medium mt-0.5">{v}</p>
                  </CardContent>
                </Card>
              ))}
              {detailPatient.medicalHistory && (
                <Card className="shadow-xs border sm:col-span-2">
                  <CardContent className="p-3">
                    <p className="text-xs text-muted-foreground">
                      Medical History
                    </p>
                    <p className="text-sm mt-0.5">
                      {detailPatient.medicalHistory}
                    </p>
                  </CardContent>
                </Card>
              )}
              {detailPatient.allergies && (
                <Card className="shadow-xs border sm:col-span-2">
                  <CardContent className="p-3">
                    <p className="text-xs text-muted-foreground">Allergies</p>
                    <p className="text-sm mt-0.5 text-red-600">
                      {detailPatient.allergies}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="appointments">
            {patientAppts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No appointments.</p>
            ) : (
              <div className="space-y-2">
                {patientAppts.map((a) => (
                  <Card key={String(a.id)} className="shadow-xs border">
                    <CardContent className="p-3 flex justify-between items-center flex-wrap gap-2">
                      <div>
                        <p className="text-sm font-medium">
                          {nsToDateStr(a.date)} at {a.time}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {a.reason} &mdash; {a.doctorName}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="consultations">
            {patientConsults.length === 0 ? (
              <p className="text-sm text-muted-foreground">No consultations.</p>
            ) : (
              <div className="space-y-2">
                {patientConsults.map((c) => (
                  <Card key={String(c.id)} className="shadow-xs border">
                    <CardContent className="p-3">
                      <p className="text-sm font-medium">
                        {nsToDateStr(c.date)} &mdash; {c.doctorName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Complaint: {c.chiefComplaint}
                      </p>
                      <p className="text-xs mt-1">Dx: {c.diagnosis}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="prescriptions">
            {patientRx.length === 0 ? (
              <p className="text-sm text-muted-foreground">No prescriptions.</p>
            ) : (
              <div className="space-y-2">
                {patientRx.map((r) => (
                  <Card key={String(r.id)} className="shadow-xs border">
                    <CardContent className="p-3">
                      <p className="text-sm font-medium">
                        {nsToDateStr(r.date)} &mdash; {r.doctorName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {r.medicines.length} medicines
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="lab">
            {patientLabs.length === 0 ? (
              <p className="text-sm text-muted-foreground">No lab orders.</p>
            ) : (
              <div className="space-y-2">
                {patientLabs.map((l) => (
                  <Card key={String(l.id)} className="shadow-xs border">
                    <CardContent className="p-3 flex justify-between items-center flex-wrap gap-2">
                      <div>
                        <p className="text-sm font-medium">{l.testName}</p>
                        <p className="text-xs text-muted-foreground">
                          {nsToDateStr(l.orderedDate)}
                        </p>
                      </div>
                      <StatusBadge status={l.status} />
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="bills">
            {patientBills.length === 0 ? (
              <p className="text-sm text-muted-foreground">No bills.</p>
            ) : (
              <div className="space-y-2">
                {patientBills.map((b) => (
                  <Card key={String(b.id)} className="shadow-xs border">
                    <CardContent className="p-3 flex justify-between items-center flex-wrap gap-2">
                      <div>
                        <p className="text-sm font-medium">
                          {nsToDateStr(b.date)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {b.items.length} items
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">
                          Rs. {b.totalAmount.toLocaleString()}
                        </span>
                        <StatusBadge status={b.status} />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div data-ocid="patients.page">
      {/* Top bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            data-ocid="patients.search_input"
            placeholder="Search by name or UID (e.g. BH-0001)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
        <Button
          data-ocid="patients.add_button"
          onClick={openAdd}
          className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a] h-9 text-sm gap-2"
        >
          <Plus className="h-4 w-4" /> Add Patient
        </Button>
      </div>

      {/* Table */}
      {isLoading ? (
        <div data-ocid="patients.loading_state" className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          data-ocid="patients.empty_state"
          className="text-center py-16 text-muted-foreground"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-12 w-12 mx-auto mb-3 opacity-30"
            aria-hidden="true"
          >
            <title>No patients</title>
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <p className="text-sm">No patients found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-card border-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
                    UID
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
                    Name
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell">
                    Age
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">
                    Blood Type
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell">
                    Contact
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden lg:table-cell">
                    Registered
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, idx) => (
                  <tr
                    key={String(p.id)}
                    data-ocid={`patients.item.${idx + 1}`}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs bg-pink-50 text-pink-700 px-2 py-0.5 rounded font-semibold">
                        {formatUID(p.id)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        className="font-medium text-foreground hover:text-pink-600 flex items-center gap-1"
                        onClick={() => setDetailPatient(p)}
                      >
                        {p.name} <ChevronRight className="h-3 w-3" />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                      {String(p.age)}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-xs font-medium bg-pink-50 text-pink-700 px-2 py-0.5 rounded-full">
                        {bloodTypeLabel(p.bloodType)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                      {p.contact}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs hidden lg:table-cell">
                      {nsToDateStr(p.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          data-ocid={`patients.edit_button.${idx + 1}`}
                          onClick={() => openEdit(p)}
                          className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`patients.delete_button.${idx + 1}`}
                          onClick={() => setDeleteId(p.id)}
                          className="p-1.5 rounded hover:bg-red-50 transition-colors text-muted-foreground hover:text-red-600"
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
        title={editingPatient ? "Edit Patient" : "Add New Patient"}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Show UID if editing */}
          {editingPatient && (
            <div className="bg-pink-50 border border-pink-200 rounded-lg p-3">
              <p className="text-xs text-pink-500 font-medium">
                Registration Number (UID)
              </p>
              <p className="text-base font-bold font-mono text-pink-700 mt-0.5">
                {formatUID(editingPatient.id)}
              </p>
              <p className="text-xs text-pink-400 mt-0.5">
                This number is permanent and cannot be changed.
              </p>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="p-name">Full Name *</Label>
              <Input
                id="p-name"
                data-ocid="patients.name.input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Patient full name"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-age">Age</Label>
              <Input
                id="p-age"
                data-ocid="patients.age.input"
                type="number"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                placeholder="Age"
                min="0"
                max="150"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-dob">Date of Birth</Label>
              <Input
                id="p-dob"
                data-ocid="patients.dob.input"
                type="date"
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Gender</Label>
              <Select
                value={form.gender}
                onValueChange={(v) => setForm({ ...form, gender: v as Gender })}
              >
                <SelectTrigger data-ocid="patients.gender.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GENDERS.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-contact">Contact *</Label>
              <Input
                id="p-contact"
                data-ocid="patients.contact.input"
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                placeholder="Phone number"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Blood Type</Label>
              <Select
                value={form.bloodType}
                onValueChange={(v) =>
                  setForm({ ...form, bloodType: v as BloodType })
                }
              >
                <SelectTrigger data-ocid="patients.bloodtype.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BLOOD_TYPES.map((bt) => (
                    <SelectItem key={bt} value={bt}>
                      {bloodTypeLabel(bt)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-address">Address</Label>
            <Input
              id="p-address"
              data-ocid="patients.address.input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Home address"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-history">Medical History</Label>
            <Textarea
              id="p-history"
              data-ocid="patients.medicalhistory.textarea"
              value={form.medicalHistory}
              onChange={(e) =>
                setForm({ ...form, medicalHistory: e.target.value })
              }
              placeholder="Previous conditions, surgeries, etc."
              rows={3}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-allergies">Allergies</Label>
            <Input
              id="p-allergies"
              data-ocid="patients.allergies.input"
              value={form.allergies}
              onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              placeholder="Known allergies"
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
              data-ocid="patients.submit_button"
              type="submit"
              className="flex-1 bg-[#3A3A3A] text-white hover:bg-[#2a2a2a]"
              disabled={createMut.isPending || updateMut.isPending}
            >
              {createMut.isPending || updateMut.isPending
                ? "Saving..."
                : editingPatient
                  ? "Update"
                  : "Add Patient"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleteMut.isPending}
        description="This will permanently delete the patient and all their records."
      />
    </div>
  );
}
