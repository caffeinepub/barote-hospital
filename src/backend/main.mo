import Map "mo:core/Map";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Migration "migration";
import Set "mo:core/Set";

(with migration = Migration.run)
actor {
  module Patient {
    public type Gender = {
      #male;
      #female;
      #other;
    };

    public type BloodType = {
      #aPos;
      #aNeg;
      #bPos;
      #bNeg;
      #abPos;
      #abNeg;
      #oPos;
      #oNeg;
    };

    public type T = {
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

    public func compare(p1 : T, p2 : T) : Order.Order {
      Nat.compare(p1.id, p2.id);
    };
  };

  module Medicine {
    public type T = {
      name : Text;
      dosage : Text;
      quantity : Nat;
    };
  };

  module Appointment {
    public type Status = {
      #pending;
      #confirmed;
      #completed;
      #cancelled;
    };

    public type T = {
      id : Nat;
      patientId : Nat;
      patientName : Text;
      doctorName : Text;
      date : Int;
      time : Text;
      reason : Text;
      status : Status;
      notes : Text;
    };

    public func compare(a1 : T, a2 : T) : Order.Order {
      Nat.compare(a1.id, a2.id);
    };
  };

  module Consultation {
    public type T = {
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

    public func compare(c1 : T, c2 : T) : Order.Order {
      Nat.compare(c1.id, c2.id);
    };
  };

  module Prescription {
    public type T = {
      id : Nat;
      consultationId : Nat;
      patientId : Nat;
      patientName : Text;
      doctorName : Text;
      date : Int;
      medicines : [Medicine.T];
      nextVisitDate : ?Int;
      notes : Text;
    };

    public func compare(p1 : T, p2 : T) : Order.Order {
      Nat.compare(p1.id, p2.id);
    };
  };

  module LabOrder {
    public type Status = {
      #ordered;
      #processing;
      #completed;
    };

    public type T = {
      id : Nat;
      patientId : Nat;
      patientName : Text;
      testName : Text;
      orderedBy : Text;
      orderedDate : Int;
      status : Status;
      results : Text;
      resultDate : ?Int;
    };

    public func compare(l1 : T, l2 : T) : Order.Order {
      Nat.compare(l1.id, l2.id);
    };
  };

  module Bill {
    public type Item = {
      description : Text;
      amount : Float;
    };

    public type Status = {
      #paid;
      #unpaid;
    };

    public type T = {
      id : Nat;
      patientId : Nat;
      patientName : Text;
      appointmentId : ?Nat;
      date : Int;
      items : [Item];
      totalAmount : Float;
      status : Status;
    };

    public func compare(b1 : T, b2 : T) : Order.Order {
      Nat.compare(b1.id, b2.id);
    };
  };

  module MedicineCategory {
    public type T = {
      id : Nat;
      name : Text;
    };

    public func compare(m1 : T, m2 : T) : Order.Order {
      Nat.compare(m1.id, m2.id);
    };
  };

  module MedicineCatalogItem {
    public type T = {
      id : Nat;
      name : Text;
      categoryId : Nat;
      categoryName : Text;
      defaultDosage : Text;
    };

    public func compare(m1 : T, m2 : T) : Order.Order {
      Nat.compare(m1.id, m2.id);
    };
  };

  module ModelPrescription {
    public type T = {
      id : Nat;
      name : Text;
      doctorName : Text;
      medicines : [Medicine.T];
      notes : Text;
    };

    public func compare(m1 : T, m2 : T) : Order.Order {
      Nat.compare(m1.id, m2.id);
    };
  };

  let patients = Map.empty<Nat, Patient.T>();
  let appointments = Map.empty<Nat, Appointment.T>();
  let consultations = Map.empty<Nat, Consultation.T>();
  let prescriptions = Map.empty<Nat, Prescription.T>();
  let labOrders = Map.empty<Nat, LabOrder.T>();
  let bills = Map.empty<Nat, Bill.T>();
  let medicineCategories = Map.fromIter<Nat, MedicineCategory.T>([(1, { id = 1; name = "Antibiotics" })].values());
  let medicineCatalogItems = Map.fromIter<Nat, MedicineCatalogItem.T>([(1, { id = 1; name = "Paracetamol"; categoryId = 3; categoryName = "Analgesics"; defaultDosage = "500mg" })].values());
  let modelPrescriptions = Map.fromIter<Nat, ModelPrescription.T>([(1, { id = 1; name = "Flu Treatment"; doctorName = "Dr. Smith"; medicines = [{ name = "Paracetamol"; dosage = "500mg"; quantity = 10 }]; notes = "Take with food" })].values());

  var nextPatientId = 1;
  var nextAppointmentId = 1;
  var nextConsultationId = 1;
  var nextPrescriptionId = 1;
  var nextLabOrderId = 1;
  var nextBillId = 1;
  var nextMedicineCategoryId = 8;
  var nextMedicineCatalogItemId = 14;
  var nextModelPrescriptionId = 4;

  public shared ({ caller }) func createPatient(patient : Patient.T) : async Nat {
    let id = nextPatientId;
    let newPatient : Patient.T = {
      patient with
      id;
      createdAt = Time.now();
    };

    patients.add(id, newPatient);
    nextPatientId += 1;
    id;
  };

  public shared ({ caller }) func updatePatient(id : Nat, patient : Patient.T) : async () {
    if (not patients.containsKey(id)) { Runtime.trap("Patient not found") };
    patients.add(id, patient);
  };

  public shared ({ caller }) func deletePatient(id : Nat) : async () {
    if (not patients.containsKey(id)) { Runtime.trap("Patient not found") };
    patients.remove(id);
  };

  public query ({ caller }) func getPatient(id : Nat) : async Patient.T {
    switch (patients.get(id)) {
      case (null) { Runtime.trap("Patient not found") };
      case (?patient) { patient };
    };
  };

  public query ({ caller }) func getAllPatients() : async [Patient.T] {
    patients.values().toArray().sort();
  };

  public shared ({ caller }) func createAppointment(appointment : Appointment.T) : async Nat {
    let id = nextAppointmentId;
    let newAppointment : Appointment.T = {
      appointment with
      id;
    };

    appointments.add(id, newAppointment);
    nextAppointmentId += 1;
    id;
  };

  public shared ({ caller }) func updateAppointment(id : Nat, appointment : Appointment.T) : async () {
    if (not appointments.containsKey(id)) { Runtime.trap("Appointment not found") };
    appointments.add(id, appointment);
  };

  public shared ({ caller }) func deleteAppointment(id : Nat) : async () {
    if (not appointments.containsKey(id)) { Runtime.trap("Appointment not found") };
    appointments.remove(id);
  };

  public query ({ caller }) func getAppointment(id : Nat) : async Appointment.T {
    switch (appointments.get(id)) {
      case (null) { Runtime.trap("Appointment not found") };
      case (?appointment) { appointment };
    };
  };

  public query ({ caller }) func getAllAppointments() : async [Appointment.T] {
    appointments.values().toArray().sort();
  };

  public query ({ caller }) func getAppointmentsByPatientId(patientId : Nat) : async [Appointment.T] {
    appointments.values().toArray().filter(func(a) { a.patientId == patientId }).sort();
  };

  public shared ({ caller }) func createConsultation(consultation : Consultation.T) : async Nat {
    let id = nextConsultationId;
    let newConsultation : Consultation.T = {
      consultation with
      id;
    };

    consultations.add(id, newConsultation);
    nextConsultationId += 1;
    id;
  };

  public shared ({ caller }) func updateConsultation(id : Nat, consultation : Consultation.T) : async () {
    if (not consultations.containsKey(id)) { Runtime.trap("Consultation not found") };
    consultations.add(id, consultation);
  };

  public shared ({ caller }) func deleteConsultation(id : Nat) : async () {
    if (not consultations.containsKey(id)) { Runtime.trap("Consultation not found") };
    consultations.remove(id);
  };

  public query ({ caller }) func getConsultation(id : Nat) : async Consultation.T {
    switch (consultations.get(id)) {
      case (null) { Runtime.trap("Consultation not found") };
      case (?consultation) { consultation };
    };
  };

  public query ({ caller }) func getAllConsultations() : async [Consultation.T] {
    consultations.values().toArray().sort();
  };

  public query ({ caller }) func getConsultationsByPatientId(patientId : Nat) : async [Consultation.T] {
    consultations.values().toArray().filter(func(c) { c.patientId == patientId }).sort();
  };

  public shared ({ caller }) func createPrescription(prescription : Prescription.T) : async Nat {
    let id = nextPrescriptionId;
    let newPrescription : Prescription.T = {
      prescription with
      id;
    };

    prescriptions.add(id, newPrescription);
    nextPrescriptionId += 1;
    id;
  };

  public shared ({ caller }) func updatePrescription(id : Nat, prescription : Prescription.T) : async () {
    if (not prescriptions.containsKey(id)) { Runtime.trap("Prescription not found") };
    prescriptions.add(id, prescription);
  };

  public shared ({ caller }) func deletePrescription(id : Nat) : async () {
    if (not prescriptions.containsKey(id)) { Runtime.trap("Prescription not found") };
    prescriptions.remove(id);
  };

  public query ({ caller }) func getPrescription(id : Nat) : async Prescription.T {
    switch (prescriptions.get(id)) {
      case (null) { Runtime.trap("Prescription not found") };
      case (?prescription) { prescription };
    };
  };

  public query ({ caller }) func getAllPrescriptions() : async [Prescription.T] {
    prescriptions.values().toArray().sort();
  };

  public query ({ caller }) func getPrescriptionsByPatientId(patientId : Nat) : async [Prescription.T] {
    prescriptions.values().toArray().filter(func(p) { p.patientId == patientId }).sort();
  };

  public shared ({ caller }) func createLabOrder(labOrder : LabOrder.T) : async Nat {
    let id = nextLabOrderId;
    let newLabOrder : LabOrder.T = {
      labOrder with
      id;
    };

    labOrders.add(id, newLabOrder);
    nextLabOrderId += 1;
    id;
  };

  public shared ({ caller }) func updateLabOrder(id : Nat, labOrder : LabOrder.T) : async () {
    if (not labOrders.containsKey(id)) { Runtime.trap("LabOrder not found") };
    labOrders.add(id, labOrder);
  };

  public shared ({ caller }) func deleteLabOrder(id : Nat) : async () {
    if (not labOrders.containsKey(id)) { Runtime.trap("LabOrder not found") };
    labOrders.remove(id);
  };

  public query ({ caller }) func getLabOrder(id : Nat) : async LabOrder.T {
    switch (labOrders.get(id)) {
      case (null) { Runtime.trap("LabOrder not found") };
      case (?labOrder) { labOrder };
    };
  };

  public query ({ caller }) func getAllLabOrders() : async [LabOrder.T] {
    labOrders.values().toArray().sort();
  };

  public query ({ caller }) func getLabOrdersByPatientId(patientId : Nat) : async [LabOrder.T] {
    labOrders.values().toArray().filter(func(l) { l.patientId == patientId }).sort();
  };

  public shared ({ caller }) func createBill(bill : Bill.T) : async Nat {
    let id = nextBillId;
    let newBill : Bill.T = {
      bill with
      id;
    };

    bills.add(id, newBill);
    nextBillId += 1;
    id;
  };

  public shared ({ caller }) func updateBill(id : Nat, bill : Bill.T) : async () {
    if (not bills.containsKey(id)) { Runtime.trap("Bill not found") };
    bills.add(id, bill);
  };

  public shared ({ caller }) func deleteBill(id : Nat) : async () {
    if (not bills.containsKey(id)) { Runtime.trap("Bill not found") };
    bills.remove(id);
  };

  public query ({ caller }) func getBill(id : Nat) : async Bill.T {
    switch (bills.get(id)) {
      case (null) { Runtime.trap("Bill not found") };
      case (?bill) { bill };
    };
  };

  public query ({ caller }) func getAllBills() : async [Bill.T] {
    bills.values().toArray().sort();
  };

  public query ({ caller }) func getBillsByPatientId(patientId : Nat) : async [Bill.T] {
    bills.values().toArray().filter(func(b) { b.patientId == patientId }).sort();
  };

  public shared ({ caller }) func createMedicineCategory(name : Text) : async Nat {
    if (medicineCategories.values().toArray().any(func(c) { c.name == name })) {
      Runtime.trap("Medicine category already exists");
    };

    let id = nextMedicineCategoryId;
    let newCategory : MedicineCategory.T = {
      id;
      name;
    };

    medicineCategories.add(id, newCategory);
    nextMedicineCategoryId += 1;
    id;
  };

  public shared ({ caller }) func updateMedicineCategory(id : Nat, name : Text) : async () {
    switch (medicineCategories.get(id)) {
      case (null) { Runtime.trap("Medicine category not found") };
      case (?category) {
        let updatedCategory : MedicineCategory.T = {
          category with
          name;
        };
        medicineCategories.add(id, updatedCategory);
      };
    };
  };

  public shared ({ caller }) func deleteMedicineCategory(id : Nat) : async () {
    if (not medicineCategories.containsKey(id)) { Runtime.trap("Medicine category not found") };
    medicineCategories.remove(id);
  };

  public query ({ caller }) func getMedicineCategory(id : Nat) : async MedicineCategory.T {
    switch (medicineCategories.get(id)) {
      case (null) { Runtime.trap("Medicine category not found") };
      case (?category) { category };
    };
  };

  public query ({ caller }) func getAllMedicineCategories() : async [MedicineCategory.T] {
    medicineCategories.values().toArray().sort();
  };

  public shared ({ caller }) func createMedicineCatalogItem(item : {
    name : Text;
    categoryId : Nat;
    defaultDosage : Text;
  }) : async Nat {
    let category = switch (medicineCategories.get(item.categoryId)) {
      case (null) { Runtime.trap("Invalid category id") };
      case (?cat) { cat };
    };

    let id = nextMedicineCatalogItemId;
    let newItem : MedicineCatalogItem.T = {
      id;
      name = item.name;
      categoryId = item.categoryId;
      categoryName = category.name; // Save name for simpler queries, costly update if name changes
      defaultDosage = item.defaultDosage;
    };

    medicineCatalogItems.add(id, newItem);
    nextMedicineCatalogItemId += 1;
    id;
  };

  public shared ({ caller }) func updateMedicineCatalogItem(id : Nat, item : {
    name : Text;
    categoryId : Nat;
    defaultDosage : Text;
  }) : async () {
    switch (medicineCatalogItems.get(id)) {
      case (null) { Runtime.trap("Medicine catalog item not found") };
      case (?oldItem) {
        let category = switch (medicineCategories.get(item.categoryId)) {
          case (null) { Runtime.trap("Invalid category id") };
          case (?cat) { cat };
        };
        let updatedItem : MedicineCatalogItem.T = {
          oldItem with
          name = item.name;
          categoryId = item.categoryId;
          categoryName = category.name;
          defaultDosage = item.defaultDosage;
        };
        medicineCatalogItems.add(id, updatedItem);
      };
    };
  };

  public shared ({ caller }) func deleteMedicineCatalogItem(id : Nat) : async () {
    if (not medicineCatalogItems.containsKey(id)) { Runtime.trap("Medicine catalog item not found") };
    medicineCatalogItems.remove(id);
  };

  public query ({ caller }) func getMedicineCatalogItem(id : Nat) : async MedicineCatalogItem.T {
    switch (medicineCatalogItems.get(id)) {
      case (null) { Runtime.trap("Medicine catalog item not found") };
      case (?item) { item };
    };
  };

  public query ({ caller }) func getAllMedicineCatalogItems() : async [MedicineCatalogItem.T] {
    medicineCatalogItems.values().toArray().sort();
  };

  public query ({ caller }) func getMedicineCatalogItemsByCategory(categoryId : Nat) : async [MedicineCatalogItem.T] {
    medicineCatalogItems.values().toArray().filter(func(item) { item.categoryId == categoryId }).sort();
  };

  public shared ({ caller }) func createModelPrescription(model : {
    name : Text;
    doctorName : Text;
    medicines : [Medicine.T];
    notes : Text;
  }) : async Nat {
    let id = nextModelPrescriptionId;
    let newModel : ModelPrescription.T = {
      id;
      name = model.name;
      doctorName = model.doctorName;
      medicines = model.medicines;
      notes = model.notes;
    };

    modelPrescriptions.add(id, newModel);
    nextModelPrescriptionId += 1;
    id;
  };

  public shared ({ caller }) func updateModelPrescription(id : Nat, model : {
    name : Text;
    doctorName : Text;
    medicines : [Medicine.T];
    notes : Text;
  }) : async () {
    switch (modelPrescriptions.get(id)) {
      case (null) { Runtime.trap("Model prescription not found") };
      case (?oldModel) {
        let updatedModel : ModelPrescription.T = {
          oldModel with
          name = model.name;
          doctorName = model.doctorName;
          medicines = model.medicines;
          notes = model.notes;
        };
        modelPrescriptions.add(id, updatedModel);
      };
    };
  };

  public shared ({ caller }) func deleteModelPrescription(id : Nat) : async () {
    if (not modelPrescriptions.containsKey(id)) { Runtime.trap("Model prescription not found") };
    modelPrescriptions.remove(id);
  };

  public query ({ caller }) func getModelPrescription(id : Nat) : async ModelPrescription.T {
    switch (modelPrescriptions.get(id)) {
      case (null) { Runtime.trap("Model prescription not found") };
      case (?model) { model };
    };
  };

  public query ({ caller }) func getAllModelPrescriptions() : async [ModelPrescription.T] {
    modelPrescriptions.values().toArray().sort();
  };

  public query ({ caller }) func getDashboardStats() : async {
    totalPatients : Nat;
    todaysAppointments : Nat;
    totalRevenue : Float;
    pendingAppointments : Nat;
  } {
    let totalPatients = patients.size();
    let today = Time.now() / 86400_000_000_000;
    let appointmentsArray = appointments.values().toArray();
    let billsArray = bills.values().toArray();

    let todaysAppointments = appointmentsArray.filter(
      func(a) {
        (a.date / 86400_000_000_000) == today;
      }
    ).size();

    let totalRevenue = billsArray.foldLeft(
      0.0,
      func(acc, bill) {
        switch (bill.status) {
          case (#paid) { acc + bill.totalAmount };
          case (#unpaid) { acc };
        };
      },
    );

    let pendingAppointments = appointmentsArray.filter(
      func(a) {
        switch (a.status) {
          case (#pending) { true };
          case (#confirmed) { false };
          case (#completed) { false };
          case (#cancelled) { false };
        };
      }
    ).size();

    {
      totalPatients;
      todaysAppointments;
      totalRevenue;
      pendingAppointments;
    };
  };

  system func preupgrade() { /* Persistent upgrax */ };
  system func postupgrade() {};
};
