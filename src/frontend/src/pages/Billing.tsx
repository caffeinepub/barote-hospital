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
import {
  Eye,
  MinusCircle,
  Pencil,
  Plus,
  PlusCircle,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Status__1 } from "../backend";
import type { T__5 as Bill, Item as BillItem } from "../backend";
import ConfirmDialog from "../components/ConfirmDialog";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import {
  useBills,
  useCreateBill,
  useDeleteBill,
  usePatients,
  useUpdateBill,
} from "../hooks/useQueries";
import { dateStrToNs, nsToDateStr, nsToInputDate, todayNs } from "../types";

interface BillItemRow {
  description: string;
  amount: string;
}

function emptyItem(): BillItemRow {
  return { description: "", amount: "" };
}

function emptyForm() {
  return {
    patientId: "",
    patientName: "",
    date: "",
    status: Status__1.unpaid,
    appointmentId: "",
  };
}

export default function Billing() {
  const { data: bills = [], isLoading } = useBills();
  const { data: patients = [] } = usePatients();
  const createMut = useCreateBill();
  const updateMut = useUpdateBill();
  const deleteMut = useDeleteBill();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Status__1>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [items, setItems] = useState<BillItemRow[]>([emptyItem()]);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [viewBill, setViewBill] = useState<Bill | null>(null);

  const filtered = bills.filter((b) => {
    const matchSearch = b.patientName
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalRevenue = bills
    .filter((b) => b.status === Status__1.paid)
    .reduce((s, b) => s + b.totalAmount, 0);
  const unpaidTotal = bills
    .filter((b) => b.status === Status__1.unpaid)
    .reduce((s, b) => s + b.totalAmount, 0);

  function openAdd() {
    setEditingBill(null);
    setForm(emptyForm());
    setItems([emptyItem()]);
    setModalOpen(true);
  }

  function openEdit(b: Bill) {
    setEditingBill(b);
    setForm({
      patientId: String(b.patientId),
      patientName: b.patientName,
      date: nsToInputDate(b.date),
      status: b.status,
      appointmentId: b.appointmentId ? String(b.appointmentId) : "",
    });
    setItems(
      b.items.map((it) => ({
        description: it.description,
        amount: String(it.amount),
      })),
    );
    setModalOpen(true);
  }

  function handlePatientSelect(pid: string) {
    const p = patients.find((pt) => String(pt.id) === pid);
    setForm({ ...form, patientId: pid, patientName: p?.name ?? "" });
  }

  function addItem() {
    setItems((prev) => [...prev, emptyItem()]);
  }

  function removeItem(i: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== i));
  }

  function updateItem(i: number, field: keyof BillItemRow, value: string) {
    setItems((prev) =>
      prev.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)),
    );
  }

  const computedTotal = items.reduce(
    (s, it) => s + (Number.parseFloat(it.amount) || 0),
    0,
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.patientName.trim()) {
      toast.error("Patient is required.");
      return;
    }
    if (items.some((it) => !it.description.trim())) {
      toast.error("All item descriptions are required.");
      return;
    }
    const billItems: BillItem[] = items.map((it) => ({
      description: it.description.trim(),
      amount: Number.parseFloat(it.amount) || 0,
    }));
    const payload: Bill = {
      id: editingBill?.id ?? BigInt(0),
      patientId: form.patientId ? BigInt(form.patientId) : BigInt(0),
      patientName: form.patientName.trim(),
      date: form.date ? dateStrToNs(form.date) : todayNs(),
      status: form.status,
      items: billItems,
      totalAmount: computedTotal,
      appointmentId: form.appointmentId
        ? BigInt(form.appointmentId)
        : undefined,
    };
    try {
      if (editingBill) {
        await updateMut.mutateAsync({ id: editingBill.id, data: payload });
        toast.success("Bill updated.");
      } else {
        await createMut.mutateAsync(payload);
        toast.success("Bill created.");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save bill.");
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteMut.mutateAsync(deleteId);
      toast.success("Bill deleted.");
      setDeleteId(null);
    } catch {
      toast.error("Failed to delete.");
    }
  }

  async function toggleStatus(bill: Bill) {
    const newStatus =
      bill.status === Status__1.paid ? Status__1.unpaid : Status__1.paid;
    try {
      await updateMut.mutateAsync({
        id: bill.id,
        data: { ...bill, status: newStatus },
      });
      toast.success(`Marked as ${newStatus}.`);
    } catch {
      toast.error("Failed to update status.");
    }
  }

  return (
    <div data-ocid="billing.page">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-5">
        <div className="bg-white rounded-xl p-4 shadow-card">
          <p className="text-xs text-muted-foreground">Total Bills</p>
          <p className="text-2xl font-bold">{bills.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-card">
          <p className="text-xs text-green-600 font-medium">Paid Revenue</p>
          <p className="text-2xl font-bold text-green-700">
            Rs. {totalRevenue.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-card col-span-2 md:col-span-1">
          <p className="text-xs text-red-500 font-medium">Unpaid Amount</p>
          <p className="text-2xl font-bold text-red-600">
            Rs. {unpaidTotal.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            data-ocid="billing.search_input"
            placeholder="Search by patient..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as "all" | Status__1)}
        >
          <SelectTrigger
            data-ocid="billing.status.select"
            className="w-32 h-9 text-sm"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value={Status__1.paid}>Paid</SelectItem>
            <SelectItem value={Status__1.unpaid}>Unpaid</SelectItem>
          </SelectContent>
        </Select>
        <Button
          data-ocid="billing.add_button"
          onClick={openAdd}
          className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a] h-9 text-sm gap-2"
        >
          <Plus className="h-4 w-4" /> New Bill
        </Button>
      </div>

      {isLoading ? (
        <div data-ocid="billing.loading_state" className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          data-ocid="billing.empty_state"
          className="text-center py-16 text-muted-foreground"
        >
          <p className="text-sm">No bills found.</p>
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
                    Date
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">
                    Items
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
                    Amount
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
                {filtered.map((b, idx) => (
                  <tr
                    key={String(b.id)}
                    data-ocid={`billing.item.${idx + 1}`}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-3 font-medium">{b.patientName}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs hidden sm:table-cell">
                      {nsToDateStr(b.date)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                      {b.items.length} item(s)
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      Rs. {b.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          data-ocid={`billing.view_button.${idx + 1}`}
                          onClick={() => setViewBill(b)}
                          className="p-1.5 rounded hover:bg-muted text-muted-foreground"
                          title="View"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`billing.toggle.${idx + 1}`}
                          onClick={() => toggleStatus(b)}
                          className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${
                            b.status === Status__1.paid
                              ? "bg-red-50 text-red-600 hover:bg-red-100"
                              : "bg-green-50 text-green-600 hover:bg-green-100"
                          }`}
                        >
                          {b.status === Status__1.paid ? "Unpaid" : "Paid"}
                        </button>
                        <button
                          type="button"
                          data-ocid={`billing.edit_button.${idx + 1}`}
                          onClick={() => openEdit(b)}
                          className="p-1.5 rounded hover:bg-muted"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`billing.delete_button.${idx + 1}`}
                          onClick={() => setDeleteId(b.id)}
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

      {/* View Bill Modal */}
      <Modal
        open={!!viewBill}
        onClose={() => setViewBill(null)}
        title="Bill Details"
        size="lg"
      >
        {viewBill && (
          <div className="space-y-4">
            <div className="flex justify-between flex-wrap gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Patient</p>
                <p className="text-sm font-semibold">{viewBill.patientName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Date</p>
                <p className="text-sm font-semibold">
                  {nsToDateStr(viewBill.date)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <StatusBadge status={viewBill.status} />
              </div>
            </div>
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/40">
                <tr>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">
                    Description
                  </th>
                  <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {viewBill.items.map((it) => (
                  <tr key={it.description} className="border-t border-border">
                    <td className="px-4 py-2">{it.description}</td>
                    <td className="px-4 py-2 text-right">
                      Rs. {it.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
                <tr className="border-t-2 border-border bg-muted/20">
                  <td className="px-4 py-2 font-semibold">Total</td>
                  <td className="px-4 py-2 text-right font-bold">
                    Rs. {viewBill.totalAmount.toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBill ? "Edit Bill" : "New Bill"}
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
                <SelectTrigger data-ocid="billing.patient.select">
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
              <Label htmlFor="bill-date">Date</Label>
              <Input
                id="bill-date"
                data-ocid="billing.date.input"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm({ ...form, status: v as Status__1 })
                }
              >
                <SelectTrigger data-ocid="billing.formstatus.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={Status__1.unpaid}>Unpaid</SelectItem>
                  <SelectItem value={Status__1.paid}>Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Line items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-sm font-semibold">Bill Items</Label>
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-1 text-xs text-pink-600 hover:underline"
              >
                <PlusCircle className="h-3.5 w-3.5" /> Add Item
              </button>
            </div>
            <div className="space-y-2">
              {items.map((it, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: dynamic form rows
                <div key={i} className="grid grid-cols-12 gap-2 items-start">
                  <div className="col-span-7">
                    <Input
                      data-ocid={`billing.item_desc.input.${i + 1}`}
                      placeholder="Description (e.g. Consultation Fee)"
                      value={it.description}
                      onChange={(e) =>
                        updateItem(i, "description", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-span-4">
                    <Input
                      data-ocid={`billing.item_amount.input.${i + 1}`}
                      type="number"
                      placeholder="Amount"
                      value={it.amount}
                      onChange={(e) => updateItem(i, "amount", e.target.value)}
                      min="0"
                    />
                  </div>
                  <div className="col-span-1 flex items-center justify-center mt-1">
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(i)}
                        className="text-red-400 hover:text-red-600"
                      >
                        <MinusCircle className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {computedTotal > 0 && (
              <div className="mt-3 text-right">
                <span className="text-sm font-semibold">
                  Total: Rs. {computedTotal.toLocaleString()}
                </span>
              </div>
            )}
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
              data-ocid="billing.submit_button"
              type="submit"
              className="flex-1 bg-[#3A3A3A] text-white"
              disabled={createMut.isPending || updateMut.isPending}
            >
              {createMut.isPending || updateMut.isPending
                ? "Saving..."
                : editingBill
                  ? "Update"
                  : "Create Bill"}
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
