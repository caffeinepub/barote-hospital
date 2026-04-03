# Barote Hospital - Hospital Management System

## Current State
New project. No existing application files.

## Requested Changes (Diff)

### Add
- Patient Registration module: create/edit/delete patient profiles (name, age, DOB, contact, address, blood type, medical history, allergies)
- Appointment Scheduling: book appointments, assign doctor, view calendar/list, status management (pending/confirmed/completed/cancelled)
- Patient Consultation: record consultation notes, diagnosis, treatment, link to appointment, update EMR per visit
- Online Prescription: generate prescription per consultation with medicine name, dosage, quantity, next visit date; printable view
- Lab & Diagnostics: create lab test orders linked to patients, record results, store result text/notes
- Billing: generate bills linked to patients/appointments, itemized charges, mark as paid/unpaid
- Admin Dashboard: KPI cards (total patients, today appointments, revenue), recent activity, quick stats
- Sample data: pre-populated patients, appointments, consultations, prescriptions, lab records, bills
- Mobile-friendly responsive layout with sidebar navigation (collapsible on mobile)
- Hospital branding: "Barote Hospital" in header, sidebar, and print templates

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan

### Backend (Motoko)
- Patient entity: id, name, age, dob, gender, contact, address, bloodType, medicalHistory, allergies, createdAt
- Appointment entity: id, patientId, doctorName, date, time, reason, status, notes
- Consultation entity: id, appointmentId, patientId, doctorName, date, chiefComplaint, diagnosis, treatment, notes
- Prescription entity: id, consultationId, patientId, doctorName, date, medicines (array: name/dosage/quantity), nextVisitDate, notes
- LabOrder entity: id, patientId, testName, orderedBy, orderedDate, status, results, resultDate
- Bill entity: id, patientId, appointmentId, date, items (array: description/amount), totalAmount, status (paid/unpaid)
- CRUD operations for all entities
- Sample data seeding on init

### Frontend
- App shell: sidebar nav + main content area, responsive (hamburger on mobile)
- Pages: Dashboard, Patients, Appointments, Consultations, Prescriptions, Lab & Diagnostics, Billing
- Dashboard: KPI cards, today's schedule table, recent consultations
- Patient list with search/filter, add/edit modal
- Appointment list + simple calendar view, book/edit/cancel
- Consultation view linked to patient, add/edit notes, EMR history
- Prescription form (add medicines dynamically), print-friendly prescription page
- Lab orders list, add test order, record results
- Billing list, generate bill, mark paid/unpaid
- Print-optimized CSS for prescription page
