# Barote Hospital

## Current State
Prescription form supports dropdown (from catalog) and manual entry (isManual=true). Manually typed medicine names are not saved to catalog for future use.

## Requested Changes (Diff)

### Add
- Save button next to manual medicine input to save typed name to catalog for future use.
- On save: add medicine under 'Custom' category (create if not present), show toast, switch row back to dropdown with new name.

### Modify
- Prescriptions.tsx: import useCreateMedicineCatalogItem, add handler, update JSX.

### Remove
- Nothing

## Implementation Plan
1. Import useCreateMedicineCatalogItem in Prescriptions.tsx.
2. Instantiate the mutation.
3. Add handleSaveManualMedicine(i) function.
4. Update manual input row JSX to include Save button.
