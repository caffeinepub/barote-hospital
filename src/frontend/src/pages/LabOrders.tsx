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
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Status } from "../backend";
import type { T__3 as LabOrder } from "../backend";
import ConfirmDialog from "../components/ConfirmDialog";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import {
  useCreateLabOrder,
  useDeleteLabOrder,
  useLabOrders,
  usePatients,
  useUpdateLabOrder,
} from "../hooks/useQueries";
import { dateStrToNs, nsToDateStr, nsToInputDate, todayNs } from "../types";

const STATUS_OPTIONS = Object.values(Status);

function emptyForm() {
  return {
    patientId: "",
    patientName: "",
    testName: "",
    orderedBy: "Dr. Ashish R. Barote",
    orderedDate: "",
    status: Status.ordered,
    results: "",
    resultDate: "",
  };
}

export default function LabOrders() {
  const { data: labOrders = [], isLoading } = useLabOrders();
  const { data: patients = [] } = usePatients();
  const createMut = useCreateLabOrder();
  const updateMut = useUpdateLabOrder();
  const deleteMut = useDeleteLabOrder();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLab, setEditingLab] = useState<LabOrder | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [viewLab, setViewLab] = useState<LabOrder | null>(null);

  const filtered = labOrders.filter(
    (l) =>
      l.patientName.toLowerCase().includes(search.toLowerCase()) ||
      l.testName.toLowerCase().includes(search.toLowerCase()),
  );

  function openAdd() {
    setEditingLab(null);
    setForm(emptyForm());
    setModalOpen(true);
  }

  function openEdit(l: LabOrder) {
    setEditingLab(l);
    setForm({
      patientId: String(l.patientId),
      patientName: l.patientName,
      testName: l.testName,
      orderedBy: l.orderedBy,
      orderedDate: nsToInputDate(l.orderedDate),
      status: l.status,
      results: l.results,
      resultDate: l.resultDate ? nsToInputDate(l.resultDate) : "",
    });
    setModalOpen(true);
  }

  function handlePatientSelect(pid: string) {
    const p = patients.find((pt) => String(pt.id) === pid);
    setForm({ ...form, patientId: pid, patientName: p?.name ?? "" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.patientName.trim() || !form.testName.trim()) {
      toast.error("Patient and test name are required.");
      return;
    }
    const payload: LabOrder = {
      id: editingLab?.id ?? BigInt(0),
      patientId: form.patientId ? BigInt(form.patientId) : BigInt(0),
      patientName: form.patientName.trim(),
      testName: form.testName.trim(),
      orderedBy: form.orderedBy.trim(),
      orderedDate: form.orderedDate ? dateStrToNs(form.orderedDate) : todayNs(),
      status: form.status,
      results: form.results.trim(),
      resultDate: form.resultDate ? dateStrToNs(form.resultDate) : undefined,
    };
    try {
      if (editingLab) {
        await updateMut.mutateAsync({ id: editingLab.id, data: payload });
        toast.success("Lab order updated.");
      } else {
        await createMut.mutateAsync(payload);
        toast.success("Lab order created.");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save lab order.");
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteMut.mutateAsync(deleteId);
      toast.success("Lab order deleted.");
      setDeleteId(null);
    } catch {
      toast.error("Failed to delete.");
    }
  }

  return (
    <div data-ocid="lab.page">
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            data-ocid="lab.search_input"
            placeholder="Search by patient or test..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
        <Button
          data-ocid="lab.add_button"
          onClick={openAdd}
          className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a] h-9 text-sm gap-2"
        >
          <Plus className="h-4 w-4" /> New Lab Order
        </Button>
      </div>

      {isLoading ? (
        <div data-ocid="lab.loading_state" className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          data-ocid="lab.empty_state"
          className="text-center py-16 text-muted-foreground"
        >
          <p className="text-sm">No lab orders found.</p>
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
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
                    Test
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell">
                    Ordered By
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">
                    Ordered Date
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
                {filtered.map((l, idx) => (
                  <tr
                    key={String(l.id)}
                    data-ocid={`lab.item.${idx + 1}`}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-3 font-medium">
                      <button
                        type="button"
                        className="hover:text-pink-600"
                        onClick={() => setViewLab(l)}
                      >
                        {l.patientName}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {l.testName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                      {l.orderedBy}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs hidden md:table-cell">
                      {nsToDateStr(l.orderedDate)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={l.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          data-ocid={`lab.edit_button.${idx + 1}`}
                          onClick={() => openEdit(l)}
                          className="p-1.5 rounded hover:bg-muted"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`lab.delete_button.${idx + 1}`}
                          onClick={() => setDeleteId(l.id)}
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

      {/* View Results Modal */}
      <Modal
        open={!!viewLab}
        onClose={() => setViewLab(null)}
        title="Lab Order Details"
        size="lg"
      >
        {viewLab && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Patient", viewLab.patientName],
                ["Test Name", viewLab.testName],
                ["Ordered By", viewLab.orderedBy],
                ["Ordered Date", nsToDateStr(viewLab.orderedDate)],
              ].map(([k, v]) => (
                <div key={k} className="border rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">{k}</p>
                  <p className="text-sm font-medium">{v}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium">Status:</p>
              <StatusBadge status={viewLab.status} />
            </div>
            {viewLab.results && (
              <div className="border rounded-lg p-3 bg-green-50">
                <p className="text-xs text-green-600 font-medium mb-1">
                  Results
                </p>
                <p className="text-sm">{viewLab.results}</p>
                {viewLab.resultDate && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Result Date: {nsToDateStr(viewLab.resultDate)}
                  </p>
                )}
              </div>
            )}
            <Button
              className="w-full"
              variant="outline"
              onClick={() => {
                setViewLab(null);
                openEdit(viewLab);
              }}
            >
              Update Results
            </Button>
          </div>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLab ? "Edit Lab Order" : "New Lab Order"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Patient *</Label>
              <Select
                value={form.patientId}
                onValueChange={handlePatientSelect}
              >
                <SelectTrigger data-ocid="lab.patient.select">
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
              <Label htmlFor="lab-test">Test Name *</Label>
              <Input
                id="lab-test"
                data-ocid="lab.testname.input"
                value={form.testName}
                onChange={(e) => setForm({ ...form, testName: e.target.value })}
                placeholder="e.g. CBC, Ultrasound"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lab-ordered-by">Ordered By</Label>
              <Input
                id="lab-ordered-by"
                data-ocid="lab.orderedby.input"
                value={form.orderedBy}
                onChange={(e) =>
                  setForm({ ...form, orderedBy: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lab-date">Ordered Date</Label>
              <Input
                id="lab-date"
                data-ocid="lab.date.input"
                type="date"
                value={form.orderedDate}
                onChange={(e) =>
                  setForm({ ...form, orderedDate: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => setForm({ ...form, status: v as Status })}
              >
                <SelectTrigger data-ocid="lab.status.select">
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
              <Label htmlFor="lab-result-date">Result Date</Label>
              <Input
                id="lab-result-date"
                data-ocid="lab.resultdate.input"
                type="date"
                value={form.resultDate}
                onChange={(e) =>
                  setForm({ ...form, resultDate: e.target.value })
                }
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lab-results">Results</Label>
            <Textarea
              id="lab-results"
              data-ocid="lab.results.textarea"
              value={form.results}
              onChange={(e) => setForm({ ...form, results: e.target.value })}
              placeholder="Enter lab results here..."
              rows={3}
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
              data-ocid="lab.submit_button"
              type="submit"
              className="flex-1 bg-[#3A3A3A] text-white"
              disabled={createMut.isPending || updateMut.isPending}
            >
              {createMut.isPending || updateMut.isPending
                ? "Saving..."
                : editingLab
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
