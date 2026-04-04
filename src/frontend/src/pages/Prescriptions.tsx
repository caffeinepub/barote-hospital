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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpen,
  FileText,
  MinusCircle,
  Pencil,
  Plus,
  PlusCircle,
  Printer,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { T__1 as Medicine, T as Prescription } from "../backend";
import ConfirmDialog from "../components/ConfirmDialog";
import Modal from "../components/Modal";
import {
  useCreateMedicineCatalogItem,
  useCreateModelPrescription,
  useCreatePrescription,
  useDeleteModelPrescription,
  useDeletePrescription,
  useMedicineCatalogItems,
  useMedicineCategories,
  useModelPrescriptions,
  usePatients,
  usePrescriptions,
  useUpdateModelPrescription,
  useUpdatePrescription,
} from "../hooks/useQueries";
import type { MedicineCatalogItem, ModelPrescription } from "../types";
import { dateStrToNs, nsToDateStr, nsToInputDate, todayNs } from "../types";

let _medUid = 0;
function nextMedUid() {
  return ++_medUid;
}

interface MedicineRow {
  uid: number;
  categoryId: string;
  name: string;
  isManual: boolean;
  dosage: string;
  quantity: string;
}

function emptyMed(): MedicineRow {
  return {
    uid: nextMedUid(),
    categoryId: "all",
    name: "",
    isManual: false,
    dosage: "",
    quantity: "1",
  };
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

function emptyTemplateForm() {
  return {
    name: "",
    doctorName: "Dr. Ashish R. Barote",
    notes: "",
  };
}

export default function Prescriptions() {
  const { data: prescriptions = [], isLoading } = usePrescriptions();
  const { data: patients = [] } = usePatients();
  const { data: categories = [] } = useMedicineCategories();
  const { data: catalogItems = [] } = useMedicineCatalogItems();
  const { data: modelPrescriptions = [] } = useModelPrescriptions();

  const createMut = useCreatePrescription();
  const updateMut = useUpdatePrescription();
  const deleteMut = useDeletePrescription();
  const createTemplate = useCreateModelPrescription();
  const updateTemplate = useUpdateModelPrescription();
  const deleteTemplate = useDeleteModelPrescription();
  const createCatalogItem = useCreateMedicineCatalogItem();

  // Prescription list state
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Prescription form modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRx, setEditingRx] = useState<Prescription | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [medicines, setMedicines] = useState<MedicineRow[]>([emptyMed()]);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [printRx, setPrintRx] = useState<Prescription | null>(null);

  // Load template picker
  const [loadTemplateOpen, setLoadTemplateOpen] = useState(false);

  // Template management
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] =
    useState<ModelPrescription | null>(null);
  const [templateForm, setTemplateForm] = useState(emptyTemplateForm());
  const [templateMedicines, setTemplateMedicines] = useState<MedicineRow[]>([
    emptyMed(),
  ]);
  const [deleteTemplateId, setDeleteTemplateId] = useState<bigint | null>(null);

  const printRef = useRef<HTMLDivElement>(null);

  // Filtering prescriptions
  const filtered = prescriptions.filter((p) => {
    const matchesSearch = p.patientName
      .toLowerCase()
      .includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (categoryFilter === "all") return true;
    // Match if any medicine in the prescription belongs to selected category
    return p.medicines.some((m) => {
      const catalogItem = catalogItems.find(
        (ci) => ci.name.toLowerCase() === m.name.toLowerCase(),
      );
      return catalogItem && String(catalogItem.categoryId) === categoryFilter;
    });
  });

  // Get medicines filtered by category for dropdown
  function getMedicinesByCategory(catId: string): MedicineCatalogItem[] {
    if (catId === "all") return catalogItems;
    return catalogItems.filter((m) => String(m.categoryId) === catId);
  }

  // --- Prescription form handlers ---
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
      rx.medicines.map((m) => {
        const ci = catalogItems.find(
          (ci) => ci.name.toLowerCase() === m.name.toLowerCase(),
        );
        return {
          uid: nextMedUid(),
          categoryId: ci ? String(ci.categoryId) : "all",
          name: m.name,
          isManual: !ci,
          dosage: m.dosage,
          quantity: String(m.quantity),
        };
      }),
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

  function updateMedField(
    i: number,
    field: keyof MedicineRow,
    value: string | boolean,
  ) {
    setMedicines((prev) =>
      prev.map((m, idx) => (idx === i ? { ...m, [field]: value } : m)),
    );
  }

  function handleMedCategoryChange(i: number, catId: string) {
    setMedicines((prev) =>
      prev.map((m, idx) =>
        idx === i
          ? { ...m, categoryId: catId, name: "", dosage: "", isManual: false }
          : m,
      ),
    );
  }

  function handleMedNameSelect(i: number, medName: string) {
    if (medName === "__manual__") {
      setMedicines((prev) =>
        prev.map((m, idx) =>
          idx === i ? { ...m, name: "", isManual: true, dosage: "" } : m,
        ),
      );
      return;
    }
    const ci = catalogItems.find((c) => c.name === medName);
    setMedicines((prev) =>
      prev.map((m, idx) =>
        idx === i
          ? {
              ...m,
              name: medName,
              isManual: false,
              dosage: ci?.defaultDosage ?? m.dosage,
            }
          : m,
      ),
    );
  }

  async function handleSaveManualMedicine(
    i: number,
    source: "prescription" | "template" = "prescription",
  ) {
    const medList = source === "prescription" ? medicines : templateMedicines;
    const setMedList =
      source === "prescription" ? setMedicines : setTemplateMedicines;
    const name = medList[i]?.name?.trim();
    if (!name) {
      toast.error("Please enter a medicine name first");
      return;
    }
    // Find or use first available category, fallback to BigInt(1)
    const customCat = categories.find((c) => c.name.toLowerCase() === "custom");
    const categoryId = customCat
      ? BigInt(customCat.id)
      : categories.length > 0
        ? BigInt(categories[0].id)
        : BigInt(1);
    try {
      await createCatalogItem.mutateAsync({
        categoryId,
        name,
        defaultDosage: "",
      });
      toast.success(`"${name}" saved to catalog`);
      setMedList((prev) =>
        prev.map((m, idx) => (idx === i ? { ...m, isManual: false } : m)),
      );
    } catch {
      toast.error("Failed to save medicine to catalog");
    }
  }

  function loadTemplate(template: ModelPrescription) {
    setMedicines(
      template.medicines.map((m) => {
        const ci = catalogItems.find(
          (ci) => ci.name.toLowerCase() === m.name.toLowerCase(),
        );
        return {
          uid: nextMedUid(),
          categoryId: ci ? String(ci.categoryId) : "all",
          name: m.name,
          isManual: !ci,
          dosage: m.dosage,
          quantity: String(m.quantity),
        };
      }),
    );
    if (!form.notes && template.notes) {
      setForm((f) => ({ ...f, notes: template.notes }));
    }
    setLoadTemplateOpen(false);
    toast.success(`Template "${template.name}" loaded.`);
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

  // --- Template handlers ---
  function openAddTemplate() {
    setEditingTemplate(null);
    setTemplateForm(emptyTemplateForm());
    setTemplateMedicines([emptyMed()]);
    setTemplateModalOpen(true);
  }

  function openEditTemplate(t: ModelPrescription) {
    setEditingTemplate(t);
    setTemplateForm({
      name: t.name,
      doctorName: t.doctorName,
      notes: t.notes,
    });
    setTemplateMedicines(
      t.medicines.map((m) => {
        const ci = catalogItems.find(
          (ci) => ci.name.toLowerCase() === m.name.toLowerCase(),
        );
        return {
          uid: nextMedUid(),
          categoryId: ci ? String(ci.categoryId) : "all",
          name: m.name,
          isManual: !ci,
          dosage: m.dosage,
          quantity: String(m.quantity),
        };
      }),
    );
    setTemplateModalOpen(true);
  }

  async function handleTemplateSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!templateForm.name.trim()) {
      toast.error("Template name is required.");
      return;
    }
    if (templateMedicines.some((m) => !m.name.trim())) {
      toast.error("All medicine names are required.");
      return;
    }
    const model = {
      name: templateForm.name.trim(),
      doctorName: templateForm.doctorName.trim(),
      notes: templateForm.notes.trim(),
      medicines: templateMedicines.map((m) => ({
        name: m.name.trim(),
        dosage: m.dosage.trim(),
        quantity: BigInt(Number.parseInt(m.quantity) || 1),
      })),
    };
    try {
      if (editingTemplate) {
        await updateTemplate.mutateAsync({ id: editingTemplate.id, model });
        toast.success("Template updated.");
      } else {
        await createTemplate.mutateAsync(model);
        toast.success("Template saved.");
      }
      setTemplateModalOpen(false);
    } catch {
      toast.error("Failed to save template.");
    }
  }

  async function handleTemplateDelete() {
    if (!deleteTemplateId) return;
    try {
      await deleteTemplate.mutateAsync(deleteTemplateId);
      toast.success("Template deleted.");
      setDeleteTemplateId(null);
    } catch {
      toast.error("Failed to delete template.");
    }
  }

  // Print view
  if (printRx) {
    return (
      <div>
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

        <div
          ref={printRef}
          className="bg-white rounded-xl shadow-card max-w-2xl mx-auto p-8"
        >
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

          {printRx.notes && (
            <div className="mb-6 p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500 font-medium mb-1">Notes</p>
              <p className="text-sm">{printRx.notes}</p>
            </div>
          )}

          <div className="mt-10 flex justify-end">
            <div className="text-center">
              <div className="border-t-2 border-gray-400 pt-2 w-40">
                <p className="text-sm font-semibold">{printRx.doctorName}</p>
                <p className="text-xs text-gray-500">Signature &amp; Stamp</p>
              </div>
            </div>
          </div>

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
      <Tabs defaultValue="prescriptions">
        <TabsList className="mb-4">
          <TabsTrigger value="prescriptions" className="gap-2">
            <FileText className="h-3.5 w-3.5" /> Prescriptions
          </TabsTrigger>
          <TabsTrigger value="templates" className="gap-2">
            <BookOpen className="h-3.5 w-3.5" /> Model Templates
          </TabsTrigger>
        </TabsList>

        {/* ---- Prescriptions Tab ---- */}
        <TabsContent value="prescriptions">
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
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-9 text-sm sm:w-44">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={String(cat.id)} value={String(cat.id)}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                        <td className="px-4 py-3 font-medium">
                          {rx.patientName}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                          {rx.doctorName}
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <span className="text-xs text-muted-foreground">
                            {rx.medicines.length} medicine
                            {rx.medicines.length !== 1 ? "s" : ""}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs hidden md:table-cell">
                          {rx.nextVisitDate
                            ? nsToDateStr(rx.nextVisitDate)
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">
                          {nsToDateStr(rx.date)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-blue-500"
                              title="Print"
                              onClick={() => setPrintRx(rx)}
                            >
                              <Printer className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={() => openEdit(rx)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
                              onClick={() => setDeleteId(rx.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </TabsContent>

        {/* ---- Model Templates Tab ---- */}
        <TabsContent value="templates">
          <div className="flex justify-end mb-4">
            <Button
              data-ocid="prescriptions.add_template_button"
              onClick={openAddTemplate}
              className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a] h-9 text-sm gap-2"
            >
              <Plus className="h-4 w-4" /> New Template
            </Button>
          </div>

          {modelPrescriptions.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">
                No templates yet. Create one to quickly fill prescriptions.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-card border-0 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
                      Template Name
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell">
                      Doctor
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">
                      Medicines
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {modelPrescriptions.map((t, idx) => (
                    <tr
                      key={String(t.id)}
                      data-ocid={`prescriptions.template.${idx + 1}`}
                      className="border-b border-border/50 last:border-0 hover:bg-muted/20"
                    >
                      <td className="px-4 py-3 font-medium">{t.name}</td>
                      <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                        {t.doctorName}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-xs text-muted-foreground">
                          {t.medicines.length} medicine
                          {t.medicines.length !== 1 ? "s" : ""}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() => openEditTemplate(t)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
                            onClick={() => setDeleteTemplateId(t.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Prescription Form Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRx ? "Edit Prescription" : "New Prescription"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Patient select */}
          <div>
            <Label htmlFor="rxPatient">Patient</Label>
            <Select value={form.patientId} onValueChange={handlePatientSelect}>
              <SelectTrigger id="rxPatient" className="mt-1">
                <SelectValue placeholder="Select patient..." />
              </SelectTrigger>
              <SelectContent>
                {patients.map((p) => (
                  <SelectItem key={String(p.id)} value={String(p.id)}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="rxDate">Date</Label>
              <Input
                id="rxDate"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="rxNextVisit">Next Visit</Label>
              <Input
                id="rxNextVisit"
                type="date"
                value={form.nextVisitDate}
                onChange={(e) =>
                  setForm({ ...form, nextVisitDate: e.target.value })
                }
                className="mt-1"
              />
            </div>
          </div>

          {/* Medicines section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Medicines</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1"
                onClick={() => setLoadTemplateOpen(true)}
              >
                <BookOpen className="h-3 w-3" /> Load Template
              </Button>
            </div>

            <div className="space-y-3">
              {medicines.map((med, i) => (
                <div
                  key={med.uid}
                  className="border border-border rounded-lg p-3 space-y-2"
                >
                  <div className="grid grid-cols-2 gap-2">
                    {/* Category */}
                    <div>
                      <Label className="text-xs">Category</Label>
                      <Select
                        value={med.categoryId}
                        onValueChange={(v) => handleMedCategoryChange(i, v)}
                      >
                        <SelectTrigger className="h-8 text-xs mt-0.5">
                          <SelectValue placeholder="All" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          {categories.map((cat) => (
                            <SelectItem
                              key={String(cat.id)}
                              value={String(cat.id)}
                            >
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {/* Quantity */}
                    <div>
                      <Label className="text-xs">Quantity</Label>
                      <Input
                        type="number"
                        min="1"
                        value={med.quantity}
                        onChange={(e) =>
                          updateMedField(i, "quantity", e.target.value)
                        }
                        className="h-8 text-xs mt-0.5"
                      />
                    </div>
                  </div>

                  {/* Medicine name */}
                  <div>
                    <Label className="text-xs">Medicine Name</Label>
                    {med.isManual ? (
                      <div className="flex gap-1 mt-0.5">
                        <Input
                          value={med.name}
                          onChange={(e) =>
                            updateMedField(i, "name", e.target.value)
                          }
                          placeholder="Enter medicine name"
                          className="h-8 text-xs flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs px-2"
                          onClick={() =>
                            handleSaveManualMedicine(i, "prescription")
                          }
                          disabled={
                            createCatalogItem.isPending || !med.name.trim()
                          }
                          title="Save to catalog for future use"
                        >
                          <Save className="h-3 w-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs px-2"
                          onClick={() => updateMedField(i, "isManual", false)}
                        >
                          List
                        </Button>
                      </div>
                    ) : (
                      <Select
                        value={med.name || ""}
                        onValueChange={(v) => handleMedNameSelect(i, v)}
                      >
                        <SelectTrigger className="h-8 text-xs mt-0.5">
                          <SelectValue placeholder="Select medicine..." />
                        </SelectTrigger>
                        <SelectContent>
                          {getMedicinesByCategory(med.categoryId).map((m) => (
                            <SelectItem key={String(m.id)} value={m.name}>
                              {m.name}
                            </SelectItem>
                          ))}
                          <SelectItem value="__manual__">
                            Other (type manually)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  {/* Dosage */}
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <Label className="text-xs">Dosage</Label>
                      <Input
                        value={med.dosage}
                        onChange={(e) =>
                          updateMedField(i, "dosage", e.target.value)
                        }
                        placeholder="e.g. 500mg twice daily"
                        className="h-8 text-xs mt-0.5"
                      />
                    </div>
                    {medicines.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-red-400 hover:text-red-600"
                        onClick={() => removeMedicine(i)}
                      >
                        <MinusCircle className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2 gap-1 text-xs"
              onClick={addMedicine}
            >
              <PlusCircle className="h-3.5 w-3.5" /> Add Medicine
            </Button>
          </div>

          <div>
            <Label htmlFor="rxNotes">Notes</Label>
            <Textarea
              id="rxNotes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="mt-1 text-sm"
              placeholder="Additional instructions..."
            />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a]"
              disabled={createMut.isPending || updateMut.isPending}
            >
              {editingRx ? "Update" : "Save"} Prescription
            </Button>
          </div>
        </form>
      </Modal>

      {/* Load Template Picker Modal */}
      <Modal
        open={loadTemplateOpen}
        onClose={() => setLoadTemplateOpen(false)}
        title="Load Template"
      >
        <div className="space-y-2">
          {modelPrescriptions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              No templates saved yet.
            </p>
          ) : (
            modelPrescriptions.map((t) => (
              <button
                key={String(t.id)}
                type="button"
                className="w-full text-left px-4 py-3 rounded-lg border border-border hover:bg-pink-50 hover:border-pink-300 transition-colors"
                onClick={() => loadTemplate(t)}
              >
                <p className="font-medium text-sm">{t.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t.medicines.length} medicine
                  {t.medicines.length !== 1 ? "s" : ""}
                  {t.notes ? ` · ${t.notes.slice(0, 40)}...` : ""}
                </p>
              </button>
            ))
          )}
        </div>
      </Modal>

      {/* Template Form Modal */}
      <Modal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        title={editingTemplate ? "Edit Template" : "New Template"}
      >
        <form onSubmit={handleTemplateSubmit} className="space-y-4">
          <div>
            <Label htmlFor="tplName">Template Name</Label>
            <Input
              id="tplName"
              value={templateForm.name}
              onChange={(e) =>
                setTemplateForm({ ...templateForm, name: e.target.value })
              }
              placeholder="e.g. Routine Antenatal"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="tplDoctor">Doctor Name</Label>
            <Input
              id="tplDoctor"
              value={templateForm.doctorName}
              onChange={(e) =>
                setTemplateForm({ ...templateForm, doctorName: e.target.value })
              }
              className="mt-1"
            />
          </div>

          {/* Template Medicines */}
          <div>
            <Label>Medicines</Label>
            <div className="space-y-3 mt-1">
              {templateMedicines.map((med, i) => (
                <div
                  key={med.uid}
                  className="border border-border rounded-lg p-3 space-y-2"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs">Category</Label>
                      <Select
                        value={med.categoryId}
                        onValueChange={(v) =>
                          setTemplateMedicines((prev) =>
                            prev.map((m, idx) =>
                              idx === i
                                ? {
                                    ...m,
                                    categoryId: v,
                                    name: "",
                                    dosage: "",
                                    isManual: false,
                                  }
                                : m,
                            ),
                          )
                        }
                      >
                        <SelectTrigger className="h-8 text-xs mt-0.5">
                          <SelectValue placeholder="All" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          {categories.map((cat) => (
                            <SelectItem
                              key={String(cat.id)}
                              value={String(cat.id)}
                            >
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Quantity</Label>
                      <Input
                        type="number"
                        min="1"
                        value={med.quantity}
                        onChange={(e) =>
                          setTemplateMedicines((prev) =>
                            prev.map((m, idx) =>
                              idx === i
                                ? { ...m, quantity: e.target.value }
                                : m,
                            ),
                          )
                        }
                        className="h-8 text-xs mt-0.5"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">Medicine Name</Label>
                    {med.isManual ? (
                      <div className="flex gap-1 mt-0.5">
                        <Input
                          value={med.name}
                          onChange={(e) =>
                            setTemplateMedicines((prev) =>
                              prev.map((m, idx) =>
                                idx === i ? { ...m, name: e.target.value } : m,
                              ),
                            )
                          }
                          placeholder="Enter medicine name"
                          className="h-8 text-xs flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs px-2"
                          onClick={() =>
                            handleSaveManualMedicine(i, "template")
                          }
                          disabled={
                            createCatalogItem.isPending || !med.name.trim()
                          }
                          title="Save to catalog for future use"
                        >
                          <Save className="h-3 w-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs px-2"
                          onClick={() =>
                            setTemplateMedicines((prev) =>
                              prev.map((m, idx) =>
                                idx === i ? { ...m, isManual: false } : m,
                              ),
                            )
                          }
                        >
                          List
                        </Button>
                      </div>
                    ) : (
                      <Select
                        value={med.name || ""}
                        onValueChange={(v) => {
                          if (v === "__manual__") {
                            setTemplateMedicines((prev) =>
                              prev.map((m, idx) =>
                                idx === i
                                  ? {
                                      ...m,
                                      name: "",
                                      isManual: true,
                                      dosage: "",
                                    }
                                  : m,
                              ),
                            );
                            return;
                          }
                          const ci = catalogItems.find((c) => c.name === v);
                          setTemplateMedicines((prev) =>
                            prev.map((m, idx) =>
                              idx === i
                                ? {
                                    ...m,
                                    name: v,
                                    isManual: false,
                                    dosage: ci?.defaultDosage ?? m.dosage,
                                  }
                                : m,
                            ),
                          );
                        }}
                      >
                        <SelectTrigger className="h-8 text-xs mt-0.5">
                          <SelectValue placeholder="Select medicine..." />
                        </SelectTrigger>
                        <SelectContent>
                          {getMedicinesByCategory(med.categoryId).map((m) => (
                            <SelectItem key={String(m.id)} value={m.name}>
                              {m.name}
                            </SelectItem>
                          ))}
                          <SelectItem value="__manual__">
                            Other (type manually)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <Label className="text-xs">Dosage</Label>
                      <Input
                        value={med.dosage}
                        onChange={(e) =>
                          setTemplateMedicines((prev) =>
                            prev.map((m, idx) =>
                              idx === i ? { ...m, dosage: e.target.value } : m,
                            ),
                          )
                        }
                        placeholder="e.g. 500mg twice daily"
                        className="h-8 text-xs mt-0.5"
                      />
                    </div>
                    {templateMedicines.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-red-400 hover:text-red-600"
                        onClick={() =>
                          setTemplateMedicines((prev) =>
                            prev.filter((_, idx) => idx !== i),
                          )
                        }
                      >
                        <MinusCircle className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2 gap-1 text-xs"
              onClick={() =>
                setTemplateMedicines((prev) => [...prev, emptyMed()])
              }
            >
              <PlusCircle className="h-3.5 w-3.5" /> Add Medicine
            </Button>
          </div>

          <div>
            <Label htmlFor="tplNotes">Notes</Label>
            <Textarea
              id="tplNotes"
              value={templateForm.notes}
              onChange={(e) =>
                setTemplateForm({ ...templateForm, notes: e.target.value })
              }
              rows={2}
              className="mt-1 text-sm"
              placeholder="Standard instructions..."
            />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTemplateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a]"
              disabled={createTemplate.isPending || updateTemplate.isPending}
            >
              {editingTemplate ? "Update" : "Save"} Template
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm delete prescription */}
      <ConfirmDialog
        open={!!deleteId}
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
        title="Delete Prescription?"
        description="This prescription will be permanently deleted."
      />

      {/* Confirm delete template */}
      <ConfirmDialog
        open={!!deleteTemplateId}
        onConfirm={handleTemplateDelete}
        onClose={() => setDeleteTemplateId(null)}
        title="Delete Template?"
        description="This template will be permanently deleted."
      />
    </div>
  );
}
