# Barote Hospital - Medicine Catalog & Prescription Enhancements

## Current State
- Prescriptions page exists with dynamic medicine rows (name, dosage, quantity typed manually)
- Medicine type is a plain inline struct with name, dosage, quantity
- No medicine catalog/database exists; doctors type medicine names manually each time
- No medicine categories exist
- No model (template) prescriptions exist
- Patient registration numbers (IDs) are auto-incremented integers but shown as IDs
- Patient search is by name only
- Backend stores: patients, appointments, consultations, prescriptions, labOrders, bills

## Requested Changes (Diff)

### Add
- **MedicineCategory**: a named category entity (id, name) stored in backend, with full CRUD
- **MedicineCatalog item**: medicine record with (id, name, category, defaultDosage) stored in backend, with full CRUD
- **Medicine Catalog management page** (accessible from sidebar or Settings): list all medicines, add/edit/delete, filter by category; manage categories (add/edit/delete)
- **Dropdown on Prescription page**: category selector; medicine name dropdown filtered by selected category; selecting a medicine auto-fills dosage field
- **Model Prescriptions**: saved prescription templates (id, name, doctorName, medicines[], notes) with full CRUD; on prescription form, a "Load Template" button lets user pick a model prescription to pre-fill medicine rows
- **Permanent UID display**: patient registration number shown as formatted UID (e.g. BH-0001) that never changes once assigned; UID is derived from patient.id
- **Patient search by Name or UID**: search bar on Patients page accepts either patient name or UID string (e.g. "BH-0042")

### Modify
- **Prescriptions page**: add category dropdown (All + specific categories), medicine name dropdown (from catalog filtered by category), auto-fill dosage from catalog when medicine selected; keep ability to type manually if not in catalog
- **Patients page**: update search to match name OR UID; show UID column in patient list
- **Sidebar/Nav**: add "Medicine Catalog" menu item

### Remove
- Nothing removed

## Implementation Plan
1. Add `MedicineCategory` and `MedicineCatalogItem` and `ModelPrescription` types and CRUD functions to Motoko backend
2. Seed sample categories (Antibiotics, Vitamins, Analgesics, Antifungals, Hormonal, Antacids, Other) and sample medicines per category
3. Add `MedicineCatalog` page with two tabs: Categories (add/edit/delete) and Medicines (add/edit/delete, filter by category)
4. Update `Prescriptions.tsx`: add category dropdown filter, medicine dropdown (catalog-filtered), auto-fill dosage; add Model Prescriptions management panel (create/edit/delete templates); add Load Template button in prescription form
5. Update `Patients.tsx`: add UID column (format: `BH-XXXX`), update search to filter by name OR UID
6. Add `MedicineCatalog` to `types.ts` Page union and wire in `App.tsx` router and `Sidebar.tsx`
7. Update `useQueries.ts` with hooks for categories, medicine catalog items, and model prescriptions
