import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Float "mo:core/Float";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";

module {
  type Gender = {
    #male;
    #female;
    #other;
  };

  type BloodType = {
    #aPos;
    #aNeg;
    #bPos;
    #bNeg;
    #abPos;
    #abNeg;
    #oPos;
    #oNeg;
  };

  type Medicine = {
    name : Text;
    dosage : Text;
    quantity : Nat;
  };

  type AppointmentStatus = {
    #pending;
    #confirmed;
    #completed;
    #cancelled;
  };

  type LabOrderStatus = {
    #ordered;
    #processing;
    #completed;
  };

  type BillStatus = {
    #paid;
    #unpaid;
  };

  type Patient = {
    id : Nat;
    name : Text;
    age : Nat;
    dob : Int;
    gender : Gender;
    contact : Text;
    address : Text;
    bloodType : BloodType;
    medicalHistory : Text;
    allergies : Text;
    createdAt : Int;
  };

  type Appointment = {
    id : Nat;
    patientId : Nat;
    patientName : Text;
    doctorName : Text;
    date : Int;
    time : Text;
    reason : Text;
    status : AppointmentStatus;
    notes : Text;
  };

  type Consultation = {
    id : Nat;
    appointmentId : Nat;
    patientId : Nat;
    patientName : Text;
    doctorName : Text;
    date : Int;
    chiefComplaint : Text;
    diagnosis : Text;
    treatment : Text;
    notes : Text;
  };

  type Prescription = {
    id : Nat;
    consultationId : Nat;
    patientId : Nat;
    patientName : Text;
    doctorName : Text;
    date : Int;
    medicines : [Medicine];
    nextVisitDate : ?Int;
    notes : Text;
  };

  type LabOrder = {
    id : Nat;
    patientId : Nat;
    patientName : Text;
    testName : Text;
    orderedBy : Text;
    orderedDate : Int;
    status : LabOrderStatus;
    results : Text;
    resultDate : ?Int;
  };

  type Bill = {
    id : Nat;
    patientId : Nat;
    patientName : Text;
    appointmentId : ?Nat;
    date : Int;
    items : [{
      description : Text;
      amount : Float;
    }];
    totalAmount : Float;
    status : BillStatus;
  };

  type MedicineCategory = {
    id : Nat;
    name : Text;
  };

  type MedicineCatalogItem = {
    id : Nat;
    name : Text;
    categoryId : Nat;
    categoryName : Text;
    defaultDosage : Text;
  };

  type ModelPrescription = {
    id : Nat;
    name : Text;
    doctorName : Text;
    medicines : [{
      name : Text;
      dosage : Text;
      quantity : Nat;
    }];
    notes : Text;
  };

  type OldActor = {
    patients : Map.Map<Nat, Patient>;
    appointments : Map.Map<Nat, Appointment>;
    consultations : Map.Map<Nat, Consultation>;
    prescriptions : Map.Map<Nat, Prescription>;
    labOrders : Map.Map<Nat, LabOrder>;
    bills : Map.Map<Nat, Bill>;
    nextPatientId : Nat;
    nextAppointmentId : Nat;
    nextConsultationId : Nat;
    nextPrescriptionId : Nat;
    nextLabOrderId : Nat;
    nextBillId : Nat;
  };

  type NewActor = {
    patients : Map.Map<Nat, Patient>;
    appointments : Map.Map<Nat, Appointment>;
    consultations : Map.Map<Nat, Consultation>;
    prescriptions : Map.Map<Nat, Prescription>;
    labOrders : Map.Map<Nat, LabOrder>;
    bills : Map.Map<Nat, Bill>;
    medicineCategories : Map.Map<Nat, MedicineCategory>;
    medicineCatalogItems : Map.Map<Nat, MedicineCatalogItem>;
    modelPrescriptions : Map.Map<Nat, ModelPrescription>;
    nextPatientId : Nat;
    nextAppointmentId : Nat;
    nextConsultationId : Nat;
    nextPrescriptionId : Nat;
    nextLabOrderId : Nat;
    nextBillId : Nat;
    nextMedicineCategoryId : Nat;
    nextMedicineCatalogItemId : Nat;
    nextModelPrescriptionId : Nat;
  };

  public func run(old : OldActor) : NewActor {
    {
      old with
      medicineCategories = Map.fromIter<Nat, MedicineCategory>([
        (1, { id = 1; name = "Antibiotics" }),
        (2, { id = 2; name = "Vitamins" }),
        (3, { id = 3; name = "Analgesics" }),
        (4, { id = 4; name = "Antifungals" }),
        (5, { id = 5; name = "Hormonal" }),
        (6, { id = 6; name = "Antacids" }),
        (7, { id = 7; name = "Other" }),
      ].values());
      medicineCatalogItems = Map.fromIter<Nat, MedicineCatalogItem>([
        (1, { id = 1; name = "Paracetamol"; categoryId = 3; categoryName = "Analgesics"; defaultDosage = "500mg" }),
        (2, { id = 2; name = "Amoxicillin"; categoryId = 1; categoryName = "Antibiotics"; defaultDosage = "500mg" }),
        (3, { id = 3; name = "Ascorbic Acid"; categoryId = 2; categoryName = "Vitamins"; defaultDosage = "1000mg" }),
        (4, { id = 4; name = "Ibuprofen"; categoryId = 3; categoryName = "Analgesics"; defaultDosage = "400mg" }),
        (5, { id = 5; name = "Cefixime"; categoryId = 1; categoryName = "Antibiotics"; defaultDosage = "200mg" }),
        (6, { id = 6; name = "Ceftriaxone"; categoryId = 1; categoryName = "Antibiotics"; defaultDosage = "1g/IV" }),
        (7, { id = 7; name = "Nytroglycerin"; categoryId = 7; categoryName = "Other"; defaultDosage = "5mg" }),
        (8, { id = 8; name = "Infraxopen"; categoryId = 1; categoryName = "Antibiotics"; defaultDosage = "500mg" }),
        (9, { id = 9; name = "Vitamin C"; categoryId = 2; categoryName = "Vitamins"; defaultDosage = "500mg" }),
        (10, { id = 10; name = "Chloramphenicol 0.5% Eye Drops"; categoryId = 1; categoryName = "Antibiotics"; defaultDosage = "1 drop" }),
        (11, { id = 11; name = "Similac"; categoryId = 7; categoryName = "Other"; defaultDosage = "500mg" }),
        (12, { id = 12; name = "Acetaminophen"; categoryId = 3; categoryName = "Analgesics"; defaultDosage = "500mg" }),
        (13, { id = 13; name = "Ranitidine"; categoryId = 6; categoryName = "Antacids"; defaultDosage = "150mg" }),
      ].values());
      modelPrescriptions = Map.fromIter<Nat, ModelPrescription>([
        (1, { id = 1; name = "Flu Treatment"; doctorName = "Dr. Smith"; medicines = [{ name = "Paracetamol"; dosage = "500mg"; quantity = 10 }]; notes = "Take with food" }),
        (2, { id = 2; name = "Vitamin Deficiency"; doctorName = "Dr. Jane"; medicines = [{ name = "Vitamin C"; dosage = "500mg"; quantity = 10 }]; notes = "Take daily" }),
        (3, { id = 3; name = "Antibiotic Course"; doctorName = "Dr. John"; medicines = [{ name = "Amoxicillin"; dosage = "200mg"; quantity = 10 }]; notes = "Take with food" }),
      ].values());
      nextMedicineCategoryId = 8;
      nextMedicineCatalogItemId = 14;
      nextModelPrescriptionId = 4;
    };
  };
};
