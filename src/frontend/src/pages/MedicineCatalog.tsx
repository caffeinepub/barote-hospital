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
import { Pencil, Pill, Plus, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "../components/ConfirmDialog";
import Modal from "../components/Modal";
import {
  useCreateMedicineCatalogItem,
  useCreateMedicineCategory,
  useDeleteMedicineCatalogItem,
  useDeleteMedicineCategory,
  useMedicineCatalogItems,
  useMedicineCategories,
  useUpdateMedicineCatalogItem,
  useUpdateMedicineCategory,
} from "../hooks/useQueries";
import type { MedicineCatalogItem, MedicineCategory } from "../types";

export default function MedicineCatalog() {
  const { data: categories = [], isLoading: catLoading } =
    useMedicineCategories();
  const { data: medicines = [], isLoading: medLoading } =
    useMedicineCatalogItems();

  const createCat = useCreateMedicineCategory();
  const updateCat = useUpdateMedicineCategory();
  const deleteCat = useDeleteMedicineCategory();
  const createMed = useCreateMedicineCatalogItem();
  const updateMed = useUpdateMedicineCatalogItem();
  const deleteMed = useDeleteMedicineCatalogItem();

  // Category state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<MedicineCategory | null>(null);
  const [catName, setCatName] = useState("");
  const [deleteCatId, setDeleteCatId] = useState<bigint | null>(null);

  // Medicine state
  const [medModalOpen, setMedModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<MedicineCatalogItem | null>(
    null,
  );
  const [medForm, setMedForm] = useState({
    name: "",
    categoryId: "",
    defaultDosage: "",
  });
  const [deleteMedId, setDeleteMedId] = useState<bigint | null>(null);
  const [filterCategoryId, setFilterCategoryId] = useState<string>("all");

  // --- Category handlers ---
  function openAddCategory() {
    setEditingCat(null);
    setCatName("");
    setCatModalOpen(true);
  }

  function openEditCategory(cat: MedicineCategory) {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatModalOpen(true);
  }

  async function handleCategorySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!catName.trim()) {
      toast.error("Category name is required.");
      return;
    }
    try {
      if (editingCat) {
        await updateCat.mutateAsync({
          id: editingCat.id,
          name: catName.trim(),
        });
        toast.success("Category updated.");
      } else {
        await createCat.mutateAsync(catName.trim());
        toast.success("Category added.");
      }
      setCatModalOpen(false);
    } catch {
      toast.error("Failed to save category.");
    }
  }

  async function handleCategoryDelete() {
    if (!deleteCatId) return;
    try {
      await deleteCat.mutateAsync(deleteCatId);
      toast.success("Category deleted.");
      setDeleteCatId(null);
    } catch {
      toast.error("Failed to delete category.");
    }
  }

  // --- Medicine handlers ---
  function openAddMedicine() {
    setEditingMed(null);
    setMedForm({ name: "", categoryId: "", defaultDosage: "" });
    setMedModalOpen(true);
  }

  function openEditMedicine(med: MedicineCatalogItem) {
    setEditingMed(med);
    setMedForm({
      name: med.name,
      categoryId: String(med.categoryId),
      defaultDosage: med.defaultDosage,
    });
    setMedModalOpen(true);
  }

  async function handleMedicineSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!medForm.name.trim()) {
      toast.error("Medicine name is required.");
      return;
    }
    if (!medForm.categoryId) {
      toast.error("Category is required.");
      return;
    }
    try {
      const item = {
        name: medForm.name.trim(),
        categoryId: BigInt(medForm.categoryId),
        defaultDosage: medForm.defaultDosage.trim(),
      };
      if (editingMed) {
        await updateMed.mutateAsync({ id: editingMed.id, item });
        toast.success("Medicine updated.");
      } else {
        await createMed.mutateAsync(item);
        toast.success("Medicine added.");
      }
      setMedModalOpen(false);
    } catch {
      toast.error("Failed to save medicine.");
    }
  }

  async function handleMedicineDelete() {
    if (!deleteMedId) return;
    try {
      await deleteMed.mutateAsync(deleteMedId);
      toast.success("Medicine deleted.");
      setDeleteMedId(null);
    } catch {
      toast.error("Failed to delete medicine.");
    }
  }

  const filteredMedicines =
    filterCategoryId === "all"
      ? medicines
      : medicines.filter((m) => String(m.categoryId) === filterCategoryId);

  return (
    <div data-ocid="medicine_catalog.page">
      <div className="flex items-center gap-3 mb-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-pink-100">
          <Pill className="h-5 w-5 text-pink-600" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-900">Medicine Catalog</h1>
          <p className="text-xs text-muted-foreground">
            Manage medicine categories and medications
          </p>
        </div>
      </div>

      <Tabs defaultValue="medicines">
        <TabsList className="mb-4">
          <TabsTrigger value="medicines" className="gap-2">
            <Pill className="h-3.5 w-3.5" /> Medicines
          </TabsTrigger>
          <TabsTrigger value="categories" className="gap-2">
            <Tag className="h-3.5 w-3.5" /> Categories
          </TabsTrigger>
        </TabsList>

        {/* ---- Medicines Tab ---- */}
        <TabsContent value="medicines">
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <Select
              value={filterCategoryId}
              onValueChange={setFilterCategoryId}
            >
              <SelectTrigger className="h-9 text-sm sm:w-52">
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
              data-ocid="medicine_catalog.add_medicine_button"
              onClick={openAddMedicine}
              className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a] h-9 text-sm gap-2 ml-auto"
            >
              <Plus className="h-4 w-4" /> Add Medicine
            </Button>
          </div>

          {medLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : filteredMedicines.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Pill className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No medicines found.</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
                        Medicine Name
                      </th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell">
                        Category
                      </th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">
                        Default Dosage
                      </th>
                      <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMedicines.map((med, idx) => (
                      <tr
                        key={String(med.id)}
                        data-ocid={`medicine_catalog.medicine.${idx + 1}`}
                        className="border-b border-border/50 last:border-0 hover:bg-muted/20"
                      >
                        <td className="px-4 py-3 font-medium">{med.name}</td>
                        <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-pink-50 text-pink-700 font-medium">
                            {med.categoryName}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                          {med.defaultDosage || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={() => openEditMedicine(med)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
                              onClick={() => setDeleteMedId(med.id)}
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

        {/* ---- Categories Tab ---- */}
        <TabsContent value="categories">
          <div className="flex justify-end mb-4">
            <Button
              data-ocid="medicine_catalog.add_category_button"
              onClick={openAddCategory}
              className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a] h-9 text-sm gap-2"
            >
              <Plus className="h-4 w-4" /> Add Category
            </Button>
          </div>

          {catLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Tag className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No categories yet.</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
                      Category Name
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell">
                      Medicines
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat, idx) => {
                    const count = medicines.filter(
                      (m) => m.categoryId === cat.id,
                    ).length;
                    return (
                      <tr
                        key={String(cat.id)}
                        data-ocid={`medicine_catalog.category.${idx + 1}`}
                        className="border-b border-border/50 last:border-0 hover:bg-muted/20"
                      >
                        <td className="px-4 py-3 font-medium">{cat.name}</td>
                        <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                          {count} medicine{count !== 1 ? "s" : ""}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={() => openEditCategory(cat)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
                              onClick={() => setDeleteCatId(cat.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Category Modal */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCat ? "Edit Category" : "Add Category"}
      >
        <form onSubmit={handleCategorySubmit} className="space-y-4">
          <div>
            <Label htmlFor="catName">Category Name</Label>
            <Input
              id="catName"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g. Antibiotics"
              className="mt-1"
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCatModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a]"
              disabled={createCat.isPending || updateCat.isPending}
            >
              {editingCat ? "Update" : "Add"} Category
            </Button>
          </div>
        </form>
      </Modal>

      {/* Medicine Modal */}
      <Modal
        open={medModalOpen}
        onClose={() => setMedModalOpen(false)}
        title={editingMed ? "Edit Medicine" : "Add Medicine"}
      >
        <form onSubmit={handleMedicineSubmit} className="space-y-4">
          <div>
            <Label htmlFor="medName">Medicine Name</Label>
            <Input
              id="medName"
              value={medForm.name}
              onChange={(e) => setMedForm({ ...medForm, name: e.target.value })}
              placeholder="e.g. Amoxicillin"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="medCategory">Category</Label>
            <Select
              value={medForm.categoryId}
              onValueChange={(v) => setMedForm({ ...medForm, categoryId: v })}
            >
              <SelectTrigger id="medCategory" className="mt-1">
                <SelectValue placeholder="Select category..." />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={String(cat.id)} value={String(cat.id)}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="medDosage">Default Dosage</Label>
            <Input
              id="medDosage"
              value={medForm.defaultDosage}
              onChange={(e) =>
                setMedForm({ ...medForm, defaultDosage: e.target.value })
              }
              placeholder="e.g. 500mg twice daily"
              className="mt-1"
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMedModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#3A3A3A] text-white hover:bg-[#2a2a2a]"
              disabled={createMed.isPending || updateMed.isPending}
            >
              {editingMed ? "Update" : "Add"} Medicine
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm delete category */}
      <ConfirmDialog
        open={!!deleteCatId}
        onConfirm={handleCategoryDelete}
        onClose={() => setDeleteCatId(null)}
        title="Delete Category?"
        description="This will delete the category. Medicines in this category will need to be reassigned."
      />

      {/* Confirm delete medicine */}
      <ConfirmDialog
        open={!!deleteMedId}
        onConfirm={handleMedicineDelete}
        onClose={() => setDeleteMedId(null)}
        title="Delete Medicine?"
        description="This medicine will be permanently removed from the catalog."
      />
    </div>
  );
}
