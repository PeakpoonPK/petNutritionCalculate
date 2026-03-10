// Mock data store (will be replaced with Supabase later)
export interface Patient {
  id: string;
  hn: string; // Hospital Number
  name: string;
  species: string;
  breed: string;
  age: number;
  weight: number;
  gender: "Male" | "Female"; // เพศ
  ownerName: string;
  ownerPhone: string;
  veterinarian: string; // หมอเจ้าของ
  // New fields from registration update
  birthDate?: string; // YYYY-MM-DD
  breedType?: "Mixed breed" | "Purebred";
  neutered?: "Intact" | "Neutered";
  housing?: "Indoor" | "Outdoor" | "Indoor & Outdoor";
  ownerEmail?: string;
  healthStatus?: "Healthy" | "Disease History";
  diseaseHistory?: string[];
  visualActiveScore?: number;
  assessmentActiveScore?: number;
  assessmentAnswers?: number[];
  registeredDate: string;
}

export interface Visit {
  id: string;
  patientId: string;
  date: string;
  checkInTime: string; // เวลาที่เข้ามาใช้บริการ
  weight?: number; // น้ำหนักตอนเข้ามา (kg)
  assignedDoctor?: string; // หมอเจ้าของไข้
  status: "waiting" | "in-progress" | "completed" | "billed" | "closed";
  chiefComplaint?: string;
  diagnosis?: string;
  treatment?: TreatmentData;
  hospital?: string; // โรงพยาบาล
  department?: "Medical Records" | "Examination Room 1" | "Examination Room 2" | "Billing"; // แผนกปัจจุบัน
  visitType?: "treatment" | "reorder";
  deliveryMethod?: "pickup" | "delivery";
  billingAmount?: number; // จำนวนเงินที่ต้องชำระ
  billingPaid?: boolean; // สถานะการชำระเงิน
  orderId?: string; // Link to the order generated
}

export type OrderStatus = "pending" | "invoiced" | "production" | "shipped" | "completed";
export type FactoryPaymentStatus = "pending" | "paid" | "verified" | "rejected";

export interface Order {
  id: string;
  visitId: string;
  patientId: string;
  patientName: string;
  date: string;
  items: any[]; // Links to foodFormulas or custom recipes
  totalAmount: number;
  status: OrderStatus;
  invoiceId?: string; // Link to Factory Invoice
}

export interface Invoice {
  id: string;
  orderIds: string[];
  totalAmount: number;
  date: string;
  paymentStatus: FactoryPaymentStatus;
  productionStatus: "wait" | "production" | "finished";
  paymentSlipUrl?: string;
  paymentVerifiedDate?: string;
}

export interface FoodHistoryItem {
  name: string;
  amountPerDay?: string;
  unit?: string; // e.g. g, kg, cup, can
  protein?: number; // g
  fat?: number; // g
  carbs?: number; // g
  calories?: number; // kcal
  notes?: string;
}

export interface TreatmentData {
  // Step 1: Physical Examination
  historyTaking?: string;
  physicalExamination?: string;
  temperature?: number;
  heartRate?: number;
  respiratoryRate?: number;
  bodyConditionScore?: number;
  diagnosisStatus?: "healthy" | "disease";
  diagnosisList?: string[];
  // Blood Test
  hasBloodTest?: boolean;
  bloodTestDate?: string;
  wbc?: number;
  rbc?: number;
  hct?: number;
  plt?: number;
  bun?: number;
  creatinine?: number;
  alt?: number;
  ast?: number;
  bloodTestNotes?: string;

  // Step 2: Nutrient Requirement
  idealBcs?: number;
  idealWeight?: number;
  crossSectionMethod?: "MinMostFit" | "MinLowest";
  aafcoStandard?: string; // e.g. "AAFCO2025AdultMaintenance"
  additionalNutrientReqs?: string[];
  foodAllergies?: string[];
  foodAvoidances?: string[];
  nutritionalNeeds?: "none" | "lose_weight" | "gain_weight";
  currentFoodHistory?: FoodHistoryItem[];
  snackHistory?: FoodHistoryItem[];
  diagnosis?: string;
  notes?: string;
  // Stomach size & RER/DER calculator
  stomachSize?: "20ml" | "30ml" | "40ml" | "custom"; // ml/kg
  stomachSizeCustom?: number; // custom ml/kg value
  rerWeightType?: "current" | "ideal"; // which weight to use for RER calc
  rerFactor?: number; // factor for DER = RER × factor

  // Step 3: Nutritional Requirements
  rer?: number; // Resting Energy Requirement
  der?: number; // Daily Energy Requirement
  proteinRequirement?: number;
  fatRequirement?: number;

  // Step 4: Food Formula
  foodType?: string;
  selectedFormulaId?: string;
  ingredients?: Array<{ name: string; amount: number; unit: string }>;
  feedingInstructions?: string;

  // Step 3: Personalized Nutrient Requirement
  personalizedNutrients?: Array<{
    nutrientName: string;
    unit: string;
    type: "Energy" | "ProximateAnalysis" | "AminoAcids" | "FattyAcids" | "Minerals" | "Vitamins";
    min: number;
    max: number;
    isConflict: boolean;
    isSelected: boolean;
    originalMin: number;
    originalMax: number;
  }>;
  selectedFormulas?: any[];
  deliveryOption?: string;
}

// Mock patients data
export let patients: Patient[] = [
  {
    id: "1",
    hn: "HN001234",
    name: "Momo",
    species: "Cat",
    breed: "Persian",
    age: 3,
    weight: 4.5,
    gender: "Female",
    neutered: "Neutered",
    housing: "Indoor",
    ownerName: "John Smith",
    ownerPhone: "+1 (555) 123-4567",
    ownerEmail: "john@example.com",
    veterinarian: "Dr. Sarah Wilson",
    healthStatus: "Healthy",
    visualActiveScore: 5,
    registeredDate: "2026-01-15",
  },
  {
    id: "2",
    hn: "HN001235",
    name: "Buddy",
    species: "Dog",
    breed: "Golden Retriever",
    age: 5,
    weight: 28.5,
    gender: "Male",
    neutered: "Intact",
    housing: "Indoor & Outdoor",
    ownerName: "Sarah Johnson",
    ownerPhone: "+1 (555) 987-6543",
    ownerEmail: "sarah.j@example.com",
    veterinarian: "Dr. Michael Chen",
    healthStatus: "Healthy",
    visualActiveScore: 10,
    registeredDate: "2026-02-20",
  },
  {
    id: "3",
    hn: "HN001236",
    name: "Luna",
    species: "Cat",
    breed: "Scottish Fold",
    age: 2,
    weight: 3.8,
    gender: "Female",
    neutered: "Neutered",
    housing: "Indoor",
    ownerName: "Emily Davis",
    ownerPhone: "+1 (555) 246-8135",
    ownerEmail: "emily@example.com",
    veterinarian: "Dr. Sarah Wilson",
    healthStatus: "Disease History",
    diseaseHistory: ["FIV"],
    visualActiveScore: 0,
    registeredDate: "2026-02-25",
  },
  {
    id: "4",
    hn: "HN001237",
    name: "Max",
    species: "Dog",
    breed: "Labrador",
    age: 4,
    weight: 32.0,
    gender: "Male",
    neutered: "Neutered",
    housing: "Outdoor",
    ownerName: "Robert Brown",
    ownerPhone: "+1 (555) 321-9876",
    ownerEmail: "robert.b@example.com",
    veterinarian: "Dr. Jennifer Lee",
    healthStatus: "Healthy",
    visualActiveScore: 5,
    registeredDate: "2026-02-28",
  },
  {
    id: "5",
    hn: "HN001238",
    name: "Bella",
    species: "Cat",
    breed: "Siamese",
    age: 1,
    weight: 3.2,
    gender: "Female",
    neutered: "Intact",
    housing: "Indoor",
    ownerName: "Lisa Anderson",
    ownerPhone: "+1 (555) 654-3210",
    ownerEmail: "lisa@example.com",
    veterinarian: "Dr. Michael Chen",
    healthStatus: "Healthy",
    visualActiveScore: 10,
    registeredDate: "2026-03-01",
  },
];

// Get today's date dynamically for mock data
const todayStr = new Date().toISOString().split("T")[0];

// Mock visits data
export let visits: Visit[] = [
  {
    id: "v1",
    patientId: "1",
    date: `${todayStr}T09:00:00`,
    checkInTime: "09:00:00",
    weight: 4.5,
    assignedDoctor: "Dr. Sarah Wilson",
    status: "waiting",
    chiefComplaint: "Loss of appetite, weight loss",
    hospital: "VetClinic Main",
    department: "Medical Records",
    billingAmount: 1000,
    billingPaid: false,
  },
  {
    id: "v2",
    patientId: "2",
    date: `${todayStr}T10:00:00`,
    checkInTime: "10:00:00",
    weight: 28.5,
    assignedDoctor: "Dr. Michael Chen",
    status: "in-progress",
    chiefComplaint: "Annual health checkup",
    hospital: "VetClinic Main",
    department: "Examination Room 1",
    billingAmount: 1500,
    billingPaid: false,
  },
  {
    id: "v3",
    patientId: "3",
    date: `${todayStr}T11:00:00`,
    checkInTime: "11:00:00",
    weight: 3.8,
    assignedDoctor: "Dr. Sarah Wilson",
    status: "in-progress",
    chiefComplaint: "Dietary adjustment needed",
    hospital: "VetClinic Main",
    department: "Examination Room 2", // Move to Exam Room 2
    billingAmount: 500,
    billingPaid: false,
  },
  {
    id: "v4",
    patientId: "4",
    date: `${todayStr}T13:00:00`,
    checkInTime: "13:00:00",
    weight: 32.0,
    assignedDoctor: "Dr. Jennifer Lee",
    status: "completed",
    chiefComplaint: "Regular checkup",
    hospital: "VetClinic Main",
    department: "Billing", // Move to Billing
    billingAmount: 1500,
    billingPaid: false,
  },
  {
    id: "v5",
    patientId: "5",
    date: `${todayStr}T14:30:00`,
    checkInTime: "14:30:00",
    weight: 3.2,
    assignedDoctor: "Dr. Michael Chen",
    status: "billed",
    chiefComplaint: "Vaccination",
    hospital: "VetClinic Main",
    department: "Billing", // Billed visits should ideally stay in Billing or be completely closed
    billingAmount: 800,
    billingPaid: true,
  },
  {
    id: "v-max-h1",
    patientId: "4",
    date: "2026-01-10T10:00:00",
    checkInTime: "10:00:00",
    weight: 31.5,
    assignedDoctor: "Dr. Jennifer Lee",
    status: "closed",
    chiefComplaint: "Skin allergy and itching",
    diagnosis: "Atopic dermatitis",
    hospital: "VetClinic Main",
    department: "Examination Room 1",
    billingAmount: 1200,
    billingPaid: true,
    treatment: {
      // Step 1
      historyTaking: "Patient has history of skin allergies. Recently showing signs of lethargy.",
      physicalExamination: "Redness around paws and ears. Mild dental tartar. Body weight stable.",
      temperature: 38.5,
      heartRate: 92,
      respiratoryRate: 26,
      bodyConditionScore: 5,
      diagnosisStatus: "disease",
      diagnosisList: ["Atopic Dermatitis", "Mild Gingivitis"],
      // Blood Test
      hasBloodTest: true,
      bloodTestDate: "2026-01-10",
      wbc: 12.5,
      rbc: 6.8,
      hct: 42,
      plt: 350,
      bun: 18,
      creatinine: 1.1,
      alt: 45,
      ast: 38,
      bloodTestNotes: "All values within normal range. WBC slightly elevated.",
      // Step 2
      idealBcs: 5,
      idealWeight: 32.0,
      aafcoStandard: "AAFCO2025AdultMaintenance",
      additionalNutrientReqs: ["SkinSupport"],
      foodAllergies: ["Chicken", "Wheat"],
      foodAvoidances: ["Corn"],
      stomachSize: "30ml",
      rerWeightType: "current",
      rerFactor: 1.4,
      rer: 850,
      der: 1190,
      // Step 3
      personalizedNutrients: [
        { nutrientName: "Crude protein", unit: "%", type: "ProximateAnalysis", min: 18, max: 25, isConflict: false, isSelected: true, originalMin: 18, originalMax: 999999 },
        { nutrientName: "Crude fat", unit: "%", type: "ProximateAnalysis", min: 5, max: 12, isConflict: false, isSelected: true, originalMin: 5, originalMax: 999999 },
        { nutrientName: "Calcium", unit: "%", type: "Minerals", min: 0.6, max: 1.2, isConflict: false, isSelected: true, originalMin: 0.6, originalMax: 1.8 },
        { nutrientName: "Phosphorus", unit: "%", type: "Minerals", min: 0.5, max: 1.0, isConflict: false, isSelected: true, originalMin: 0.5, originalMax: 1.6 }
      ],
      // Step 4
      foodType: "homecooked",
      selectedFormulas: [
        {
          recipeId: "mock-recipe-2",
          packagingType: 'homecooked',
          homecookedSticker: true,
          homecookedContainer: true,
          homecookedMixType: 'all_in_one',
          ingredients: [
            { name: "Lean Beef", amount: 60, unit: "g" },
            { name: "Sweet Potato", amount: 30, unit: "g" },
            { name: "Spinach", amount: 10, unit: "g" }
          ],
          daysToMake: 7,
          mealsPerDay: 2,
          metabolizableEnergy: 1250,
          gramsPerDay: 350,
          recipeNutrients: [
            { nutrientName: "Crude protein", unit: "%", percentFm: 22.1, percentDm: 50.2, min: 18, max: 25, isInRange: true },
            { nutrientName: "Crude fat", unit: "%", percentFm: 8.4, percentDm: 18.7, min: 5, max: 12, isInRange: true }
          ],
          matchPercentage: 92
        }
      ],
      deliveryOption: 'pickup',
      feedingInstructions: "Feed 175g per meal, twice daily. Serve fresh.",
    }
  },
  {
    id: "v-max-h2",
    patientId: "4",
    date: "2026-02-05T14:00:00",
    checkInTime: "14:00:00",
    weight: 32.2,
    assignedDoctor: "Dr. Jennifer Lee",
    status: "closed",
    chiefComplaint: "Ear infection follow up",
    diagnosis: "Otitis externa resolved",
    hospital: "VetClinic Main",
    department: "Examination Room 2",
    billingAmount: 850,
    billingPaid: true,
    treatment: {
      physicalExamination: "Ears are clean. No discharge. Normal response to sound.",
      temperature: 38.2,
      heartRate: 85,
      respiratoryRate: 22,
      bodyConditionScore: 5,
      diagnosisStatus: "healthy",
      feedingInstructions: "Maintain current diet.",
    }
  },
];

// Mock Orders
export let orders: Order[] = [
  {
    id: "ORD-001",
    visitId: "v5",
    patientId: "5",
    patientName: "Bella",
    date: `${todayStr}T14:30:00`,
    items: [
      { name: "Standard Mix", amount: 5, unit: "kg", price: 800 }
    ],
    totalAmount: 800,
    status: "pending"
  },
  {
    id: "ORD-002",
    visitId: "v-max-h1",
    patientId: "4",
    patientName: "Max",
    date: "2026-01-10T10:00:00",
    items: [
      { name: "Custom Mix (v-max-h1)", amount: 7, unit: "kg", price: 1200 }
    ],
    totalAmount: 1200,
    status: "invoiced",
    invoiceId: "INV-001"
  }
];

// Mock Invoices
export let invoices: Invoice[] = [
  {
    id: "INV-001",
    orderIds: ["ORD-002"],
    totalAmount: 1200,
    date: "2026-03-01T09:00:00",
    paymentStatus: "verified",
    productionStatus: "production",
    paymentVerifiedDate: "2026-03-01T10:30:00"
  }
];

// Helper functions
export function addPatient(patient: Patient) {
  patients = [...patients, patient];
}

export function getPatient(id: string): Patient | undefined {
  return patients.find((p) => p.id === id);
}

export function addVisit(visit: Visit) {
  visits = [...visits, visit];
}

export function getVisit(id: string): Visit | undefined {
  return visits.find((v) => v.id === id);
}

export function updateVisit(id: string, updates: Partial<Visit>) {
  visits = visits.map((v) => (v.id === id ? { ...v, ...updates } : v));
}

export function updatePatient(id: string, updates: Partial<Patient>) {
  patients = patients.map((p) => (p.id === id ? { ...p, ...updates } : p));
}

export function getTodayVisits(): Visit[] {
  const today = new Date().toISOString().split("T")[0];
  return visits.filter((v) => v.date.startsWith(today));
}

export function getPatientVisits(patientId: string): Visit[] {
  return visits.filter((v) => v.patientId === patientId);
}

export function getOrders(): Order[] {
  return orders;
}

export function getInvoices(): Invoice[] {
  return invoices;
}

export function createInvoice(orderIds: string[]): Invoice {
  const selectedOrders = orders.filter(o => orderIds.includes(o.id));
  const totalAmount = selectedOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  const newInvoice: Invoice = {
    id: `INV-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
    orderIds,
    totalAmount,
    date: new Date().toISOString(),
    paymentStatus: "pending",
    productionStatus: "wait"
  };

  invoices = [...invoices, newInvoice];

  // Update order statuses
  orders = orders.map(o =>
    orderIds.includes(o.id) ? { ...o, status: "invoiced" as OrderStatus, invoiceId: newInvoice.id } : o
  );

  return newInvoice;
}

export function updateInvoice(id: string, updates: Partial<Invoice>) {
  invoices = invoices.map(inv => inv.id === id ? { ...inv, ...updates } : inv);

  // If production status changed to finished, update orders
  if (updates.productionStatus === "finished") {
    const inv = invoices.find(i => i.id === id);
    if (inv) {
      orders = orders.map(o =>
        inv.orderIds.includes(o.id) ? { ...o, status: "completed" as OrderStatus } : o
      );
    }
  }
}

export function updateOrder(id: string, updates: Partial<Order>) {
  orders = orders.map(o => o.id === id ? { ...o, ...updates } : o);
}

export function confirmPayment(visitId: string) {
  const visit = visits.find(v => v.id === visitId);
  if (!visit) return;

  // Update visit
  visit.billingPaid = true;
  visit.status = "closed";

  // Create Order
  const patient = patients.find(p => p.id === visit.patientId);

  const newOrder: Order = {
    id: `ORD-${Date.now().toString().slice(-6)}`,
    visitId: visit.id,
    patientId: visit.patientId,
    patientName: patient?.name || "Unknown",
    date: new Date().toISOString(),
    items: visit.treatment?.selectedFormulas || [],
    totalAmount: visit.billingAmount || 0,
    status: "pending"
  };

  orders = [...orders, newOrder];
  return newOrder;
}