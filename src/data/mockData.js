export const initialPatients = [
  {
    id: "p1",
    name: "Marcus T. Anderson",
    mrn: "883-291-004",
    dob: "11/04/1962",
    age: 61,
    gender: "Male",
    ward: "Ward A - Cardiology",
    bed: "A7",
    doctor: "Dr. H. Smith",
    status: "Critical",
    admissionDate: "Oct 24, 09:15",
    allergies: ["Penicillin Allergy"],
    risks: ["Fall Risk"],
    vitals: { bp: "142/88", hr: 84, temp: "98.9", spo2: 91 },
    problems: [
      { code: "J44.9", name: "COPD, unsp.", onset: "2018" },
      { code: "I10", name: "Essential Hypertension", onset: "2015" }
    ],
    medications: [
      { name: "Lisinopril 20mg", instructions: "PO Daily", type: "pill" },
      { name: "Albuterol HFA", instructions: "2 puffs Q4H PRN", type: "inhaler" }
    ]
  },
  {
    id: "p2",
    name: "Jane A. Doe",
    mrn: "894-33-210",
    dob: "05/14/1982",
    age: 42,
    gender: "Female",
    ward: "ICU",
    bed: "101-A",
    doctor: "Dr. Sarah Jenkins",
    status: "Critical",
    admissionDate: "Oct 12, 08:30",
    bloodType: "O- Negative",
    allergies: ["Penicillin (Severe)", "Latex (Mild)"],
    risks: ["High Fall Risk"],
    vitals: { bp: "150/92", hr: 92, temp: "99.1", spo2: 94 },
    problems: [
      { code: "I21.9", name: "Acute Myocardial Infarction", onset: "2023" },
      { code: "I10", name: "Hypertension", onset: "2020" }
    ],
    medications: [
      { name: "Aspirin 81mg", instructions: "PO Daily", type: "pill" },
      { name: "Metoprolol 50mg", instructions: "PO BID", type: "pill" }
    ]
  },
  {
    id: "p3",
    name: "Eleanor Rigby",
    mrn: "33219-B",
    dob: "03/12/1976",
    age: 48,
    gender: "Female",
    ward: "Ward B - Neurology",
    bed: "B4",
    doctor: "Dr. T. Nguyen",
    status: "Stable",
    admissionDate: "Oct 24, 10:30",
    allergies: ["None"],
    risks: [],
    vitals: { bp: "120/78", hr: 72, temp: "98.6", spo2: 98 },
    problems: [{ code: "G43.9", name: "Migraine, unspecified", onset: "2021" }],
    medications: [{ name: "Sumatriptan 50mg", instructions: "PRN", type: "pill" }]
  },
  {
    id: "p4",
    name: "Samuel L. Jackson",
    mrn: "11094-C",
    dob: "12/21/1948",
    age: 75,
    gender: "Male",
    ward: "Ward C - Oncology",
    bed: "C3",
    doctor: "Dr. K. Patel",
    status: "Normal",
    admissionDate: "Oct 24, 11:45",
    allergies: ["Sulfa Drugs"],
    risks: [],
    vitals: { bp: "128/82", hr: 76, temp: "98.4", spo2: 97 },
    problems: [{ code: "C61", name: "Malignant neoplasm of prostate", onset: "2022" }],
    medications: [{ name: "Bicalutamide 50mg", instructions: "PO Daily", type: "pill" }]
  },
  {
    id: "p5",
    name: "Sarah Connor",
    mrn: "55432-A",
    dob: "05/18/1970",
    age: 54,
    gender: "Female",
    ward: "Ward A - Cardiology",
    bed: "A8",
    doctor: "Dr. H. Smith",
    status: "Critical",
    admissionDate: "Oct 24, 13:20",
    allergies: ["Codeine"],
    risks: ["Fall Risk"],
    vitals: { bp: "160/100", hr: 110, temp: "100.2", spo2: 89 },
    problems: [{ code: "I50.9", name: "Heart failure, unspecified", onset: "2019" }],
    medications: [{ name: "Furosemide 40mg", instructions: "IV Daily", type: "pill" }]
  }
];

export const initialBeds = [
  { id: "A1", ward: "Ward A - Cardiology", status: "Stable", patientName: "A. Miller", mrn: "88219-A" },
  { id: "A2", ward: "Ward A - Cardiology", status: "Stable", patientName: "B. Davis", mrn: "88220-A" },
  { id: "A3", ward: "Ward A - Cardiology", status: "Stable", patientName: "C. Evans", mrn: "88221-A" },
  { id: "A4", ward: "Ward A - Cardiology", status: "Vacant", patientName: null, mrn: null },
  { id: "A5", ward: "Ward A - Cardiology", status: "Normal", patientName: "D. Frank", mrn: "88222-A" },
  { id: "A6", ward: "Ward A - Cardiology", status: "Normal", patientName: "E. Grace", mrn: "88223-A" },
  { id: "A7", ward: "Ward A - Cardiology", status: "Critical", patientName: "Marcus T. Anderson", mrn: "883-291-004" },
  { id: "A8", ward: "Ward A - Cardiology", status: "Critical", patientName: "Sarah Connor", mrn: "55432-A" },

  { id: "B1", ward: "Ward B - Neurology", status: "Normal", patientName: "F. Harris", mrn: "99101-B" },
  { id: "B2", ward: "Ward B - Neurology", status: "Vacant", patientName: null, mrn: null },
  { id: "B3", ward: "Ward B - Neurology", status: "Vacant", patientName: null, mrn: null },
  { id: "B4", ward: "Ward B - Neurology", status: "Stable", patientName: "Eleanor Rigby", mrn: "33219-B" },
  { id: "B5", ward: "Ward B - Neurology", status: "Stable", patientName: "G. Ivers", mrn: "99102-B" },
  { id: "B6", ward: "Ward B - Neurology", status: "Critical", patientName: "H. Jones", mrn: "99103-B" },
  { id: "B7", ward: "Ward B - Neurology", status: "Normal", patientName: "K. Long", mrn: "99104-B" },
  { id: "B8", ward: "Ward B - Neurology", status: "Vacant", patientName: null, mrn: null },

  { id: "C1", ward: "Ward C - Oncology", status: "Critical", patientName: "L. Mason", mrn: "77101-C" },
  { id: "C2", ward: "Ward C - Oncology", status: "Critical", patientName: "M. Nelson", mrn: "77102-C" },
  { id: "C3", ward: "Ward C - Oncology", status: "Normal", patientName: "Samuel L. Jackson", mrn: "11094-C" },
  { id: "C4", ward: "Ward C - Oncology", status: "Stable", patientName: "N. Owens", mrn: "77103-C" },
  { id: "C5", ward: "Ward C - Oncology", status: "Vacant", patientName: null, mrn: null },
  { id: "C6", ward: "Ward C - Oncology", status: "Vacant", patientName: null, mrn: null },
  { id: "C7", ward: "Ward C - Oncology", status: "Stable", patientName: "P. Quinn", mrn: "77104-C" },
  { id: "C8", ward: "Ward C - Oncology", status: "Normal", patientName: "R. Stevens", mrn: "77105-C" },

  { id: "101-A", ward: "ICU", status: "Critical", patientName: "Jane A. Doe", mrn: "894-33-210" },
  { id: "101-B", ward: "ICU", status: "Stable", patientName: "Jane Smith", mrn: "10291-I" },
  { id: "102-A", ward: "ICU", status: "Normal", patientName: "Robert Cole", mrn: "10292-I" },
  { id: "102-B", ward: "ICU", status: "Vacant", patientName: null, mrn: null }
];

export const initialInvoices = [
  {
    id: "INV-2023-0891",
    patientName: "Eleanor Pena",
    mrn: "MRN-84729",
    dob: "05/14/1982",
    address: "456 Connaught Place, New Delhi, India 110001",
    amount: 14500.00,
    status: "Pending",
    invoiceDate: "Oct 10, 2023",
    dueDate: "Oct 24, 2023",
    lineItems: [
      { code: "99283", description: "Emergency Room Intake & Triage", qty: 1, unitPrice: 8500.00, total: 8500.00 },
      { code: "70450", description: "CT Scan High-Resolution - Head/Brain", qty: 1, unitPrice: 4500.00, total: 4500.00 },
      { code: "80053", description: "Comprehensive Blood Metabolic Panel", qty: 1, unitPrice: 1500.00, total: 1500.00 }
    ],
    subtotal: 14500.00,
    tax: 0.00,
    insuranceAdjustment: 0.00,
    totalDue: 14500.00
  },
  {
    id: "INV-2023-0890",
    patientName: "Cody Fisher",
    mrn: "MRN-10294",
    dob: "09/22/1990",
    address: "789 Brigade Road, Bengaluru, Karnataka 560001",
    amount: 3200.50,
    status: "Paid",
    invoiceDate: "Oct 06, 2023",
    dueDate: "Oct 20, 2023",
    lineItems: [
      { code: "99214", description: "Outpatient Specialist Consultation", qty: 1, unitPrice: 2200.50, total: 2200.50 },
      { code: "85025", description: "Complete Blood Count (CBC)", qty: 1, unitPrice: 1000.00, total: 1000.00 }
    ],
    subtotal: 3200.50,
    tax: 0.00,
    insuranceAdjustment: 0.00,
    totalDue: 3200.50
  },
  {
    id: "INV-2023-0889",
    patientName: "Albert Flores",
    mrn: "MRN-33421",
    dob: "11/02/1968",
    address: "12 Marine Drive, Mumbai, Maharashtra 400020",
    amount: 42000.00,
    status: "Insurance Claim",
    invoiceDate: "Oct 04, 2023",
    dueDate: "Oct 18, 2023",
    lineItems: [
      { code: "99291", description: "ICU Critical Care Day 1", qty: 1, unitPrice: 32000.00, total: 32000.00 },
      { code: "93000", description: "12-Lead Electrocardiogram (ECG)", qty: 1, unitPrice: 10000.00, total: 10000.00 }
    ],
    subtotal: 42000.00,
    tax: 0.00,
    insuranceAdjustment: 0.00,
    totalDue: 42000.00
  },
  {
    id: "INV-2023-0888",
    patientName: "Savannah Nguyen",
    mrn: "MRN-99102",
    dob: "04/30/1995",
    address: "88 Park Street, Kolkata, West Bengal 700016",
    amount: 850.00,
    status: "Overdue",
    invoiceDate: "Sep 20, 2023",
    dueDate: "Oct 05, 2023",
    lineItems: [
      { code: "99213", description: "Follow-up Clinic Visit", qty: 1, unitPrice: 850.00, total: 850.00 }
    ],
    subtotal: 850.00,
    tax: 0.00,
    insuranceAdjustment: 0.00,
    totalDue: 850.00
  }
];

// Demo-mode collections (used only when Supabase env vars are not configured).
// Shapes mirror the dbMappers output so views can swap to live data later.
export const demoAppointments = [
  {
    id: "apt-1", patientId: "p1", patientName: "Marcus T. Anderson",
    type: "Diagnostic Scanner Reservation", scannerType: "CT Thorax High-Resolution",
    symptoms: "Shortness of breath, persistent cough", date: "2026-01-05", time: "10:30 AM",
    status: "Confirmed", doctor: "Dr. S. Chen — Pulmonology & Respiratory", department: "Radiology / Imaging"
  },
  {
    id: "apt-2", patientId: "p2", patientName: "Jane A. Doe",
    type: "Doctor Consultation", scannerType: "N/A (Clinical Consultation)",
    symptoms: "Follow-up on cardiac recovery", date: "2026-01-06", time: "09:00 AM",
    status: "Confirmed", doctor: "Dr. Sarah Jenkins — Chief of Staff", department: "Clinical Outpatient"
  },
  {
    id: "apt-3", patientId: "p3", patientName: "Eleanor Rigby",
    type: "Doctor Consultation", scannerType: "N/A (Clinical Consultation)",
    symptoms: "Recurring migraines", date: "2026-01-07", time: "02:00 PM",
    status: "Pending", doctor: "Dr. T. Nguyen — Neurology Specialist", department: "Clinical Outpatient"
  }
];

export const demoSchedules = [
  { id: "sch-1", title: "Cardiac Cath Lab Session", physician: "Dr. Sarah Jenkins", department: "Cardiology", date: "2026-01-05", time_window: "08:00 AM - 11:00 AM", event_type: "Procedure", location: "Cath Lab 2", status: "Scheduled" },
  { id: "sch-2", title: "Oncology Tumor Board", physician: "Dr. K. Patel", department: "Oncology", date: "2026-01-06", time_window: "02:00 PM - 03:30 PM", event_type: "Meeting", location: "Conference Room B", status: "Scheduled" },
  { id: "sch-3", title: "General Ward Rounds", physician: "Dr. H. Smith", department: "Internal Medicine", date: "2026-01-06", time_window: "07:00 AM - 09:00 AM", event_type: "Rounds", location: "Ward A", status: "Scheduled" }
];

export const demoClinicalReports = [
  { id: "rep-1", title: "Monthly Clinical Outcomes Summary", department: "Quality & Safety", author: "Dr. Sarah Jenkins", date: "Dec 28, 2025", period: "December 2025", metricsSummary: "Readmission rate 4.2% (-0.8 MoM). Average LOS 4.6 days. Sepsis bundle compliance 91%.", status: "Published", type: "Outcome" },
  { id: "rep-2", title: "AI Diagnostic Accuracy Audit", department: "Radiology", author: "AI Governance Committee", date: "Dec 21, 2025", period: "Q4 2025", metricsSummary: "1,240 scans analyzed. Model agreement with radiologist 94.6%. 3 escalated discrepancies.", status: "Published", type: "AI Audit" },
  { id: "rep-3", title: "Ward B Infection Control Review", department: "Neurology", author: "Infection Control Unit", date: "Dec 15, 2025", period: "November 2025", metricsSummary: "HAI rate 1.9 per 1,000 bed days. Hand hygiene compliance 88%. No outbreaks.", status: "Draft", type: "Safety" }
];

export const demoClinicalNotes = [
  { id: "note-1", patientId: "p1", authorId: null, authorName: "Dr. S. Chen", noteText: "Continue current bronchodilator regimen. Monitor SpO2 closely overnight; escalate if below 90%.", createdAt: "2025-12-30T08:12:00Z" },
  { id: "note-2", patientId: "p2", authorId: null, authorName: "Dr. Sarah Jenkins", noteText: "Troponin trending down. Patient stable for step-down evaluation in 48 hours.", createdAt: "2025-12-30T06:45:00Z" },
  { id: "note-3", patientId: "p3", authorId: null, authorName: "Dr. T. Nguyen", noteText: "Migraine frequency unchanged on prophylaxis. Review trigger diary at next visit.", createdAt: "2025-12-29T15:30:00Z" }
];

export const demoNotifications = [
  { id: "notif-1", recipientId: null, title: "Critical Vitals Alert", message: "Sarah Connor (Bed A8) SpO2 dropped to 89%. Immediate review requested.", type: "alert", isRead: false, time: "5 min ago", createdAt: "2025-12-31T08:55:00Z" },
  { id: "notif-2", recipientId: null, title: "New Patient Admitted", message: "Marcus T. Anderson admitted to Ward A. Diagnosis: COPD exacerbation.", type: "success", isRead: false, time: "1 hr ago", createdAt: "2025-12-31T07:50:00Z" },
  { id: "notif-3", recipientId: null, title: "Appointment Booked", message: "Eleanor Rigby booked a Neurology consultation for Jan 07, 02:00 PM.", type: "info", isRead: true, time: "3 hrs ago", createdAt: "2025-12-31T05:40:00Z" }
];

export const demoDoctors = [
  { id: "doc-1", name: "Dr. Sarah Jenkins", specialty: "Cardiology & Critical Care", role: "Attending Physician", status: "On Duty", assignedPatients: 14, rating: "4.9", phone: "+91 98110 12345", email: "s.jenkins@medinexa.health", shift: "07:00 - 19:00" },
  { id: "doc-2", name: "Dr. S. Chen", specialty: "Pulmonology & Respiratory Medicine", role: "Attending Physician", status: "On Duty", assignedPatients: 11, rating: "4.8", phone: "+91 98110 22345", email: "s.chen@medinexa.health", shift: "07:00 - 19:00" },
  { id: "doc-3", name: "Dr. T. Nguyen", specialty: "Neurology & Neuro-Oncology", role: "Consultant", status: "On Call", assignedPatients: 9, rating: "4.9", phone: "+91 98110 32345", email: "t.nguyen@medinexa.health", shift: "19:00 - 07:00" },
  { id: "doc-4", name: "Dr. K. Patel", specialty: "Oncology & Internal Medicine", role: "Consultant", status: "On Duty", assignedPatients: 12, rating: "4.7", phone: "+91 98110 42345", email: "k.patel@medinexa.health", shift: "07:00 - 19:00" },
  { id: "doc-5", name: "Dr. H. Smith", specialty: "Internal & Preventive Medicine", role: "Resident", status: "Off Duty", assignedPatients: 7, rating: "4.6", phone: "+91 98110 52345", email: "h.smith@medinexa.health", shift: "19:00 - 07:00" }
];

export const aiDiagnosticModel = {
  scanInfo: {
    type: "CT Thorax w/o Contrast",
    scanDate: "Oct 24, 2023",
    accession: "AC-99281-B",
    series: "Ser: 4 Img: 42",
    windowing: "WL: -600 WW: 1500",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuA30AWzOJjFRBBSk-AZHEJZvHRSXFXnovfh5N-Adifpi8Lyp7pjIjOcz46t2sakfqkd3Ty3Q1V0rI3pfpkF8UQ5RPzhZu-DZr4JM6DlkxcNYUpr29zg9ZYWGPiphpo_sdQv-jmB-Bfk3J2q6ZjZMuPlPPygBLl88F67rCOqBJxdcHMk2DPsQ4qves71Kz9Q7AQQlVDs4f_oP9rOLbFhkjBCgEIU3m3wNlslKlYDJ6rcxoJPqL9053g"
  },
  findings: [
    {
      id: "f1",
      title: "Pneumonia, right lower lobe",
      category: "Acute",
      confidence: 94,
      description: "Consolidation with air bronchograms identified in the RLL.",
      features: ["Lobar consolidation", "Air bronchograms present", "No pleural effusion"],
      suggestedActions: [
        "Order CBC and Sputum Culture",
        "Review empirical antibiotic protocol"
      ]
    },
    {
      id: "f2",
      title: "Mild Emphysematous Changes",
      category: "Chronic",
      confidence: 82,
      description: "Centrilobular lucencies noted in upper lobes, consistent with known COPD history.",
      features: ["Centrilobular lucencies upper lobes", "Mild hyperinflation"],
      suggestedActions: ["Continue bronchodilator therapy"]
    }
  ]
};
