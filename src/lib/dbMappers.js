export const formatRelativeTime = (isoTimestamp) => {
  if (!isoTimestamp) return 'Just now';
  const created = new Date(isoTimestamp).getTime();
  if (Number.isNaN(created)) return String(isoTimestamp);

  const diffSeconds = Math.max(0, Math.floor((Date.now() - created) / 1000));
  if (diffSeconds < 60) return 'Just now';
  const diffMins = Math.floor(diffSeconds / 60);
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? '' : 's'} ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hr${diffHours === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
};

export const formatShortDate = (value) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
};

export const mapPatientRow = (row) => {
  const problems = (row.patient_problems || [])
    .slice()
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary))
    .map((pr) => ({
      id: pr.id,
      code: pr.icd_code || 'R69',
      name: pr.name,
      onset: pr.onset || '',
      isPrimary: Boolean(pr.is_primary),
      aiDiagnosed: Boolean(pr.ai_diagnosed)
    }));

  const medications = (row.prescriptions || [])
    .slice()
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .map((rx) => ({
      id: rx.id,
      name: rx.medication_name,
      dosage: rx.dosage || '',
      frequency: rx.frequency || '',
      instructions: rx.instructions || '',
      type: rx.med_type || 'pill',
      prescriber: rx.prescriber || row.doctor_name || '',
      status: rx.status || 'Active',
      startDate: rx.start_date || null,
      endDate: rx.end_date || null
    }));

  const latestScan = (row.ai_scans || [])
    .slice()
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))[0];

  const scanInfo = latestScan
    ? {
        id: latestScan.id,
        name: latestScan.scan_name || latestScan.scan_type,
        type: latestScan.scan_type,
        accession: latestScan.accession || null,
        series: latestScan.series || null,
        windowing: latestScan.windowing || null,
        imageUrl: latestScan.image_url || null,
        storagePath: latestScan.storage_path || null,
        finding: latestScan.finding,
        confidence: latestScan.confidence != null ? Number(latestScan.confidence) : null,
        icdCode: latestScan.icd_code || 'J18.9',
        datasetUsed: latestScan.dataset_used || null,
        scanDescription: latestScan.scan_description || '',
        diagnosisDescription: latestScan.diagnosis_description || '',
        features: latestScan.features || [],
        nextSteps: latestScan.suggested_actions || [],
        confirmed: Boolean(latestScan.confirmed)
      }
    : undefined;

  return {
    id: row.id,
    userId: row.user_id || null,
    mrn: row.mrn,
    name: row.name,
    dob: row.dob || 'N/A',
    age: row.age ?? 0,
    gender: row.gender || 'N/A',
    bloodType: row.blood_type || null,
    ward: row.ward || 'Unassigned',
    bed: row.bed_id || 'Unassigned',
    doctor: row.doctor_name || 'Unassigned',
    status: row.status,
    admissionDate:
      row.admission_label ||
      (row.admission_date
        ? new Date(row.admission_date).toLocaleString('en-US', {
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          })
        : 'N/A'),
    phone: row.phone || null,
    emergencyContact: row.emergency_contact || null,
    address: row.address || null,
    chronicConditions: row.chronic_conditions || null,
    insuranceProvider: row.insurance_provider || null,
    insurancePolicyNo: row.insurance_policy_no || null,
    insuranceGroupNo: row.insurance_group_no || null,
    allergies: row.allergies || [],
    risks: row.risks || [],
    vitals: row.vitals || { bp: '--/--', hr: '--', temp: '--', spo2: '--' },
    problems,
    medications,
    scanInfo
  };
};

export const mapBedRow = (row) => ({
  id: row.id,
  ward: row.ward,
  status: row.status,
  patientName: row.patient_name || null,
  mrn: row.mrn || null,
  updatedAt: row.updated_at
});

export const mapInvoiceRow = (row) => {
  const lineItems = (row.invoice_line_items || []).map((li) => ({
    id: li.id,
    code: li.cpt_code || '',
    description: li.description,
    qty: li.qty,
    unitPrice: Number(li.unit_price),
    total: Number(li.total ?? li.qty * li.unit_price)
  }));

  return {
    id: row.id,
    patientId: row.patient_id || null,
    patientName: row.patient_name,
    mrn: row.mrn || '',
    dob: row.dob || 'N/A',
    address: row.address || 'N/A',
    amount: Number(row.amount),
    subtotal: Number(row.subtotal),
    tax: Number(row.tax || 0),
    insuranceAdjustment: Number(row.insurance_adjustment || 0),
    totalDue: Number(row.amount),
    status: row.status,
    invoiceDate: formatShortDate(row.invoice_date),
    dueDate: formatShortDate(row.due_date),
    rawInvoiceDate: row.invoice_date,
    rawDueDate: row.due_date,
    lineItems
  };
};

export const mapAppointmentRow = (row) => ({
  id: row.id,
  patientId: row.patient_id || null,
  patientName: row.patient_name,
  type: row.type,
  scannerType: row.scanner_type || 'N/A (Clinical Consultation)',
  symptoms: row.symptoms || '',
  date: row.appointment_date,
  time: row.appointment_time,
  status: row.status,
  doctor: row.doctor_name,
  department: row.department || 'Clinical Outpatient'
});

export const mapScheduleRow = (row) => ({
  id: row.id,
  title: row.title,
  physician: row.physician,
  department: row.department,
  date: row.schedule_date,
  time: row.time_window,
  type: row.event_type,
  location: row.location || `${row.department} Suite`,
  status: row.status
});

export const mapReportRow = (row) => ({
  id: row.id,
  title: row.title,
  department: row.department,
  author: row.author,
  date: formatShortDate(row.report_date),
  period: row.period || '',
  metricsSummary: row.metrics_summary || '',
  status: row.status,
  type: row.report_type
});

export const mapNotificationRow = (row) => ({
  id: row.id,
  recipientId: row.recipient_id || null,
  title: row.title,
  message: row.message,
  type: row.type,
  isRead: Boolean(row.is_read),
  time: formatRelativeTime(row.created_at),
  createdAt: row.created_at
});
