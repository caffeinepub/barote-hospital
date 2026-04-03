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
import { CalendarDays, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Status__2 } from "../backend";
import type { T__6 as Appointment } from "../backend";
import ConfirmDialog from "../components/ConfirmDialog";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import {
  useAppointments,
  useCreateAppointment,
  useDeleteAppointment,
  usePatients,
  useUpdateAppointment,
} from "../hooks/useQueries";
import { dateStrToNs, nsToDateStr, nsToInputDate, todayNs } from "../types";

type StatusFilter = "all" | Status__2;

const STATUS_OPTIONS = Object.values(Status__2);

function emptyForm() {
  return {
    patientId: "",
    patientName: "",
    doctorName: "Dr. Ashish R. Barote",
    date: "",
    time: "09:00",
    reason: "",
    status: Status__2.pending,
    notes: "",
  };
}

export default function Appointments() {
  const { data: appointments = [], isLoading } = useAppointments();
  const { data: patients = [] } = usePatients();
  const createMut = useCreateAppointment();
  const updateMut = useUpdateAppointment();
  const deleteMut = useDeleteAppointment();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApt, setEditingApt] = useState<Appointment | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");

  const filtered = appointments.filter((a) => {
    const matchSearch =
      a.patientName.toLowerCase().includes(search.toLowerCase()) ||
      a.doctorName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  function openAdd() {
    setEditingApt(null);
    setForm(emptyForm());
    setModalOpen(true);
  }

  function openEdit(a: Appointment) {
    setEditingApt(a);
    setForm({
      patientId: String(a.patientId),
      patientName: a.patientName,
      doctorName: a.doctorName,
      date: nsToInputDate(a.date),
      time: a.time,
      reason: a.reason,
      status: a.status,
      notes: a.notes,
    });
    setModalOpen(true);
  }

  function handlePatientSelect(patientId: string) {
    const p = patients.find((pt) => String(pt.id) === patientId);
    setForm({ ...form, patientId, patientName: p?.name ?? "" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.patientName.trim() || !form.date || !form.reason.trim()) {
      toast.error("Patient, date, and reason are required.");
      return;
    }
    const payload: Appointment = {
      id: editingApt?.id ?? BigInt(0),
      patientId: form.patientId ? BigInt(form.patientId) : BigInt(0),
      patientName: form.patientName.trim(),
      doctorName: form.doctorName.trim(),
      date: dateStrToNs(form.date),
      time: form.time,
      reason: form.reason.trim(),
      status: form.status,
      notes: form.notes.trim(),
    };
    try {
      if (editingApt) {
        await updateMut.mutateAsync({ id: editingApt.id, data: payload });
        toast.success("Appointment updated.");
      } else {
        await createMut.mutateAsync(payload);
        toast.success("Appointment booked.");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save appointment.");
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteMut.mutateAsync(deleteId);
      toast.success("Appointment deleted.");
      setDeleteId(null);
    } catch {
      toast.error("Failed to delete.");
    }
  }

  // Calendar view: group by date
  const calendarMap = new Map<string, Appointment[]>();
  if (viewMode === "calendar") {
    for (const a of appointments) {
      const key = nsToInputDate(a.date);
      if (!calendarMap.has(key)) calendarMap.set(key, []);
      calendarMap.get(key)!.push(a);
    }
  }

  const sortedDates = [...calendarMap.keys()].sort((a, b) =>
    a.localeCompare(b),
  );

  return (
    <div data-ocid="appointments.page">
      {/* Top bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            data-ocid="appointments.search_input"
            placeholder="Search by patient or doctor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as StatusFilter)}
        >
          <SelectTrigger
            data-ocid="appointments.status.select"
            className="w-36 h-9 text-sm"
          >
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-1.5">
          <Button
            data-ocid="appointments.list.toggle"
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("list")}
            className={viewMode === "list" ? "bg-[#3A3A3A] text-white" : ""}
          >
            List
          </Button>
          <Button
            data-ocid="appointments.calendar.toggle"
            variant={viewMode === "calendar" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("calendar")}
            className={viewMode === "calendar" ? "bg-[#3A3A3A] text-white" : ""}
          >
            <CalendarDays className="h-4 w-4" />
          </Button>
        </div>
        <Button
          data-ocid="appointments.add_button"
          onClick={openAdd}
          className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a] h-9 text-sm gap-2"
        >
          <Plus className="h-4 w-4" /> Book
        </Button>
      </div>

      {isLoading ? (
        <div data-ocid="appointments.loading_state" className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      ) : viewMode === "calendar" ? (
        // Calendar View
        <div className="space-y-4">
          {sortedDates.length === 0 ? (
            <div
              data-ocid="appointments.empty_state"
              className="text-center py-16 text-muted-foreground"
            >
              <p className="text-sm">No appointments to display.</p>
            </div>
          ) : (
            sortedDates.map((dateKey) => (
              <div
                key={dateKey}
                className="bg-white rounded-xl shadow-card border-0 overflow-hidden"
              >
                <div className="bg-pink-50 px-4 py-2.5 border-b border-pink-100">
                  <p className="text-sm font-semibold text-pink-700">
                    {new Date(`${dateKey}T00:00:00`).toLocaleDateString(
                      "en-US",
                      {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      },
                    )}
                    <span className="ml-2 text-xs font-normal text-pink-500">
                      {calendarMap.get(dateKey)!.length} appointments
                    </span>
                  </p>
                </div>
                <div className="divide-y divide-border/50">
                  {calendarMap.get(dateKey)!.map((a) => (
                    <div
                      key={String(a.id)}
                      className="flex items-center justify-between px-4 py-3 flex-wrap gap-2"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          {a.time} — {a.patientName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {a.reason} • {a.doctorName}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={a.status} />
                        <button
                          type="button"
                          onClick={() => openEdit(a)}
                          className="p-1 rounded hover:bg-muted"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(a.id)}
                          className="p-1 rounded hover:bg-red-50 text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      ) : // List View
      filtered.length === 0 ? (
        <div
          data-ocid="appointments.empty_state"
          className="text-center py-16 text-muted-foreground"
        >
          <p className="text-sm">No appointments found.</p>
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
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
                    Date &amp; Time
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">
                    Reason
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a, idx) => (
                  <tr
                    key={String(a.id)}
                    data-ocid={`appointments.item.${idx + 1}`}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-3 font-medium">{a.patientName}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                      {a.doctorName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {nsToDateStr(a.date)} {a.time}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell max-w-[180px] truncate">
                      {a.reason}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          data-ocid={`appointments.edit_button.${idx + 1}`}
                          onClick={() => openEdit(a)}
                          className="p-1.5 rounded hover:bg-muted"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`appointments.delete_button.${idx + 1}`}
                          onClick={() => setDeleteId(a.id)}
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
        title={editingApt ? "Edit Appointment" : "Book Appointment"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Patient *</Label>
              <Select
                value={form.patientId}
                onValueChange={handlePatientSelect}
              >
                <SelectTrigger data-ocid="appointments.patient.select">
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
                <div>
                  <Label
                    htmlFor="apt-pname"
                    className="text-xs text-muted-foreground"
                  >
                    Or enter name manually
                  </Label>
                  <Input
                    id="apt-pname"
                    value={form.patientName}
                    onChange={(e) =>
                      setForm({ ...form, patientName: e.target.value })
                    }
                    placeholder="Patient name"
                  />
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="apt-doctor">Doctor</Label>
              <Input
                id="apt-doctor"
                data-ocid="appointments.doctor.input"
                value={form.doctorName}
                onChange={(e) =>
                  setForm({ ...form, doctorName: e.target.value })
                }
                placeholder="Doctor name"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm({ ...form, status: v as Status__2 })
                }
              >
                <SelectTrigger data-ocid="appointments.formstatus.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="apt-date">Date *</Label>
              <Input
                id="apt-date"
                data-ocid="appointments.date.input"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="apt-time">Time</Label>
              <Input
                id="apt-time"
                data-ocid="appointments.time.input"
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="apt-reason">Reason *</Label>
            <Input
              id="apt-reason"
              data-ocid="appointments.reason.input"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Reason for visit"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="apt-notes">Notes</Label>
            <Textarea
              id="apt-notes"
              data-ocid="appointments.notes.textarea"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Additional notes..."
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
              data-ocid="appointments.submit_button"
              type="submit"
              className="flex-1 bg-[#3A3A3A] text-white"
              disabled={createMut.isPending || updateMut.isPending}
            >
              {createMut.isPending || updateMut.isPending
                ? "Saving..."
                : editingApt
                  ? "Update"
                  : "Book"}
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
