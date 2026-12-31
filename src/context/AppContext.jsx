import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  aiDiagnosticModel,
  initialPatients,
  initialBeds,
  initialInvoices,
  demoAppointments,
  demoSchedules,
  demoClinicalReports,
  demoClinicalNotes,
  demoNotifications,
  demoDoctors
} from '../data/mockData';
import { getDiagnosisPrescription } from '../data/datasetClassifier';
import { supabase, isDemoMode } from '../lib/supabaseClient';
import {
  mapPatientRow,
  mapBedRow,
  mapInvoiceRow,
  mapAppointmentRow,
  mapScheduleRow,
  mapReportRow,
  mapNotificationRow
} from '../lib/dbMappers';

const AppContext = createContext();

const ALLOWED_ROLES = new Set(['admin', 'doctor', 'patient']);

const DEFAULT_TITLES = {
  admin: 'Administrator',
  doctor: 'Attending Physician',
  patient: 'Patient Care Portal'
};

// Deterministic demo credentials for reviewing the dashboards without Supabase
const DEMO_ACCOUNTS = {
  'admin@medinexa.health': { password: 'demo1234', role: 'admin', name: 'Sarah Jenkins', title: 'Chief Hospital Administrator', department: 'Hospital Administration' },
  'doctor@medinexa.health': { password: 'demo1234', role: 'doctor', name: 'S. Chen', title: 'Attending Physician', department: 'Pulmonology' },
  'patient@medinexa.health': { password: 'demo1234', role: 'patient', name: 'Jane A. Doe', title: 'Patient', department: null }
};

const mapProfileToUser = (profile, authEmail) => ({
  id: profile.id,
  name: profile.full_name || authEmail?.split('@')[0] || 'User',
  email: profile.email || authEmail || '',
  role: profile.role,
  title: profile.title || DEFAULT_TITLES[profile.role] || 'User',
  department: profile.department || null,
  phone: profile.phone || null
});

export const AppProvider = ({ children }) => {
  // Real Supabase Authentication State
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Role is derived strictly from the database profile row (never from client input)
  const currentRole = profile && ALLOWED_ROLES.has(profile.role) ? profile.role : null;
  const loggedInUser = profile ? mapProfileToUser(profile, session?.user?.email) : null;

  const [activeAdminTab, setActiveAdminTab] = useState('dashboard');
  const [activeDoctorTab, setActiveDoctorTab] = useState('patientDetail');
  const [activePatientTab, setActivePatientTab] = useState('home');

  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [beds, setBeds] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [clinicalReports, setClinicalReports] = useState([]);
  const [clinicalNotes, setClinicalNotes] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');

  // Modals & Panels State
  const [selectedBed, setSelectedBed] = useState(null);
  const [isBedModalOpen, setIsBedModalOpen] = useState(false);

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

  const [isNewNoteModalOpen, setIsNewNoteModalOpen] = useState(false);
  const [isPatientChatOpen, setIsPatientChatOpen] = useState(false);
  const [isMobilePreview, setIsMobilePreview] = useState(false);

  const [chatMessages, setChatMessages] = useState([
    { sender: "assistant", text: "Hello, I'm your MediNexa Care Assistant. How can I help you today?", time: "09:00 AM" }
  ]);

  // Demo mode: local UI-only copies of mock collections so views stay interactive
  const [demoPatients, setDemoPatients] = useState(initialPatients);
  const [demoBeds, setDemoBeds] = useState(initialBeds);
  const [demoInvoices, setDemoInvoices] = useState(initialInvoices);
  const [demoAppointmentsState, setDemoAppointmentsState] = useState(demoAppointments);
  const [demoSchedulesState, setDemoSchedulesState] = useState(demoSchedules);
  const [demoReportsState, setDemoReportsState] = useState(demoClinicalReports);
  const [demoNotesState, setDemoNotesState] = useState(demoClinicalNotes);
  const [demoNotificationsState, setDemoNotificationsState] = useState(demoNotifications);

  const selectedDemoPatient = demoPatients.find((p) => p.id === selectedPatientId) || demoPatients[0] || null;
  const selectedPatient = isDemoMode
    ? selectedDemoPatient
    : patients.find(p => p.id === selectedPatientId) || patients[0] || null;
  const isStaff = currentRole === 'admin' || currentRole === 'doctor';

  const resetRoleTabs = useCallback((role) => {
    if (role === 'admin') setActiveAdminTab('dashboard');
    if (role === 'doctor') setActiveDoctorTab('patientDetail');
    if (role === 'patient') setActivePatientTab('home');
  }, []);

  // Load current user profile from public.profiles
  const fetchUserProfile = useCallback(async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, title, department, phone')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data || !ALLOWED_ROLES.has(data.role)) {
      throw new Error('Your account does not have a valid role assigned in profiles.');
    }
    return data;
  }, []);

  // Initialize session and subscribe to auth state changes
  useEffect(() => {
    if (isDemoMode) {
      // Restore a prior demo sign-in from this browser session
      const stored = window.sessionStorage.getItem('medinexa_demo_role');
      if (stored && ALLOWED_ROLES.has(stored)) {
        const acct = Object.values(DEMO_ACCOUNTS).find((a) => a.role === stored);
        setProfile({
          id: `demo-${stored}`,
          email: `${stored}@medinexa.health`,
          full_name: acct?.name || stored,
          role: stored,
          title: acct?.title || stored,
          department: acct?.department || null,
          phone: null
        });
        setSession({ demo: true, user: { id: `demo-${stored}` } });
      }
      setAuthLoading(false);
      return;
    }

    let isMounted = true;

    const initAuth = async () => {
      try {
        const { data: { session: initialSession }, error } = await supabase.auth.getSession();
        if (error) {
          if (isMounted) {
            setAuthError(error.message);
            setSession(null);
            setProfile(null);
          }
          return;
        }
        if (isMounted) {
          setSession(initialSession);
          if (!initialSession?.user) {
            setProfile(null);
            setAuthLoading(false);
          }
        }
      } catch (err) {
        if (isMounted) {
          setAuthError(err?.message || 'Unable to verify authentication session.');
          setSession(null);
          setProfile(null);
          setAuthLoading(false);
        }
      }
    };

    initAuth();

    if (isDemoMode) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      // Only update session synchronously here; profile fetching runs in the effect below
      setSession(nextSession);
      if (!nextSession?.user) {
        setProfile(null);
        setAuthLoading(false);
      } else {
        setAuthLoading(true);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Fetch profile whenever the authenticated user ID changes
  useEffect(() => {
    if (isDemoMode) return;

    const userId = session?.user?.id;
    if (!userId) return;

    let cancelled = false;

    const loadProfile = async () => {
      setAuthLoading(true);
      setAuthError('');
      try {
        const loadedProfile = await fetchUserProfile(userId);
        if (!cancelled) {
          setProfile(loadedProfile);
          resetRoleTabs(loadedProfile.role);
        }
      } catch (err) {
        if (!cancelled) {
          setProfile(null);
          setAuthError(
            err?.message || 'Could not load your user profile. Please contact an administrator.'
          );
          await supabase.auth.signOut();
          setSession(null);
        }
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, fetchUserProfile, resetRoleTabs]);

  // Role switching is disabled: roles come strictly from public.profiles
  const switchRole = useCallback((requestedRole) => {
    if (requestedRole && currentRole && requestedRole !== currentRole) {
      console.warn(
        `Blocked unauthorized role switch from "${currentRole}" to "${requestedRole}". Roles are enforced via Supabase profiles.`
      );
    }
  }, [currentRole]);

  const signIn = async (email, password) => {
    setAuthError('');

    if (isDemoMode) {
      const key = email.trim().toLowerCase();
      const acct = DEMO_ACCOUNTS[key];
      if (!acct || acct.password !== password) {
        const err = new Error('Invalid demo credentials. Use admin@ / doctor@ / patient@medinexa.health with password demo1234.');
        setAuthError(err.message);
        throw err;
      }
      const demoProfile = {
        id: `demo-${acct.role}`,
        email: key,
        full_name: acct.name,
        role: acct.role,
        title: acct.title,
        department: acct.department,
        phone: null
      };
      window.sessionStorage.setItem('medinexa_demo_role', acct.role);
      setSession({ demo: true, user: { id: demoProfile.id } });
      setProfile(demoProfile);
      resetRoleTabs(demoProfile.role);
      return demoProfile;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });
    if (error) {
      setAuthError(error.message);
      throw error;
    }

    const loadedProfile = await fetchUserProfile(data.user.id);
    setSession(data.session);
    setProfile(loadedProfile);
    resetRoleTabs(loadedProfile.role);
    return loadedProfile;
  };

  const signUpPatient = async ({ fullName, email, password }) => {
    setAuthError('');

    if (isDemoMode) {
      // Demo registration signs the user straight into the patient portal
      const demoProfile = {
        id: 'demo-patient-self',
        email: email.trim(),
        full_name: fullName.trim(),
        role: 'patient',
        title: 'Patient',
        department: null,
        phone: null
      };
      window.sessionStorage.setItem('medinexa_demo_role', 'patient');
      setSession({ demo: true, user: { id: demoProfile.id } });
      setProfile(demoProfile);
      resetRoleTabs('patient');
      return { requiresConfirmation: false, profile: demoProfile };
    }

    setAuthError('');
    const cleanEmail = email.trim();
    const cleanName = fullName.trim();

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName
        }
      }
    });

    if (error) {
      setAuthError(error.message);
      throw error;
    }

    // If email confirmation is enabled, session will be null until confirmed
    if (!data.session) {
      return { requiresConfirmation: true, profile: null };
    }

    // Wait briefly/retry once in case the auth.users trigger just inserted the profile row
    let loadedProfile = null;
    try {
      loadedProfile = await fetchUserProfile(data.user.id);
    } catch {
      await new Promise(resolve => setTimeout(resolve, 400));
      loadedProfile = await fetchUserProfile(data.user.id);
    }

    setSession(data.session);
    setProfile(loadedProfile);
    resetRoleTabs(loadedProfile.role);
    return { requiresConfirmation: false, profile: loadedProfile };
  };

  const signOut = async () => {
    setAuthError('');

    if (isDemoMode) {
      window.sessionStorage.removeItem('medinexa_demo_role');
      setSession(null);
      setProfile(null);
      setPatients([]);
      setSelectedPatientId(null);
      setBeds([]);
      setInvoices([]);
      setAppointments([]);
      setSchedules([]);
      setClinicalReports([]);
      setClinicalNotes([]);
      setNotifications([]);
      setDataError('');
      setIsNewNoteModalOpen(false);
      setIsPatientChatOpen(false);
      setIsBedModalOpen(false);
      setIsInvoiceModalOpen(false);
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) {
      setAuthError(error.message);
      throw error;
    }
    setSession(null);
    setProfile(null);
    setPatients([]);
    setSelectedPatientId(null);
    setBeds([]);
    setInvoices([]);
    setAppointments([]);
    setSchedules([]);
    setClinicalReports([]);
    setClinicalNotes([]);
    setNotifications([]);
    setDataError('');
    setIsNewNoteModalOpen(false);
    setIsPatientChatOpen(false);
    setIsBedModalOpen(false);
    setIsInvoiceModalOpen(false);
  };

  // Load hospital operational data from Supabase for Admin / Doctor staff sessions
  const loadStaffData = useCallback(async () => {
    if (isDemoMode) {
      // Demo mode: seed from mock collections; no Supabase calls
      setPatients(demoPatients);
      setSelectedPatientId((prev) =>
        prev && demoPatients.some((p) => p.id === prev) ? prev : demoPatients[0]?.id || null
      );
      setBeds(demoBeds);
      setInvoices(demoInvoices);
      setAppointments(demoAppointmentsState);
      setSchedules(demoSchedulesState);
      setClinicalReports(demoReportsState);
      setClinicalNotes(demoNotesState);
      setNotifications(demoNotificationsState);
      return;
    }

    if (!session?.user || !isStaff) return;

    setDataLoading(true);
    setDataError('');
    try {
      const [
        patientsRes,
        bedsRes,
        invoicesRes,
        appointmentsRes,
        schedulesRes,
        reportsRes,
        notesRes,
        notificationsRes
      ] = await Promise.all([
        supabase
          .from('patients')
          .select('*, patient_problems(*), prescriptions(*), ai_scans(*)')
          .neq('status', 'Discharged')
          .order('created_at', { ascending: false }),
        supabase
          .from('beds')
          .select('*')
          .order('id', { ascending: true }),
        supabase
          .from('invoices')
          .select('*, invoice_line_items(*)')
          .order('created_at', { ascending: false }),
        supabase
          .from('appointments')
          .select('*')
          .order('appointment_date', { ascending: true }),
        supabase
          .from('schedules')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('clinical_reports')
          .select('*')
          .order('report_date', { ascending: false }),
        supabase
          .from('clinical_notes')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100),
        supabase
          .from('notifications')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50)
      ]);

      const firstError =
        patientsRes.error ||
        bedsRes.error ||
        invoicesRes.error ||
        appointmentsRes.error ||
        schedulesRes.error ||
        reportsRes.error ||
        notesRes.error ||
        notificationsRes.error;

      if (firstError) throw firstError;

      const mappedPatients = (patientsRes.data || []).map(mapPatientRow);
      setPatients(mappedPatients);
      setSelectedPatientId((prev) =>
        prev && mappedPatients.some((p) => p.id === prev) ? prev : mappedPatients[0]?.id || null
      );
      setBeds((bedsRes.data || []).map(mapBedRow));
      setInvoices((invoicesRes.data || []).map(mapInvoiceRow));
      setAppointments((appointmentsRes.data || []).map(mapAppointmentRow));
      setSchedules((schedulesRes.data || []).map(mapScheduleRow));
      setClinicalReports((reportsRes.data || []).map(mapReportRow));
      setClinicalNotes((notesRes.data || []).map((n) => ({
        id: n.id,
        patientId: n.patient_id,
        authorId: n.author_id,
        authorName: n.author_name,
        noteText: n.note_text,
        createdAt: n.created_at
      })));
      setNotifications((notificationsRes.data || []).map(mapNotificationRow));
    } catch (err) {
      console.error('Failed to load hospital data from Supabase:', err);
      setDataError(err?.message || 'Unable to load hospital data from Supabase.');
    } finally {
      setDataLoading(false);
    }
  }, [session?.user, isStaff, demoPatients, demoBeds, demoInvoices, demoAppointmentsState, demoSchedulesState, demoReportsState, demoNotesState, demoNotificationsState]);

  useEffect(() => {
    if (isDemoMode && currentRole) {
      loadStaffData();
      return;
    }
    if (session?.user && isStaff) {
      loadStaffData();
    }
  }, [session?.user, isStaff, currentRole, loadStaffData]);

  const addNotification = useCallback(async ({ title, message, type = 'info', recipientId = null }) => {
    if (isDemoMode) {
      const demoNotif = {
        id: `notif-${Date.now()}`,
        recipientId,
        title,
        message,
        type,
        isRead: false,
        time: 'Just now',
        createdAt: new Date().toISOString()
      };
      setNotifications((prev) => [demoNotif, ...prev]);
      return demoNotif;
    }

    const { data, error } = await supabase
      .from('notifications')
      .insert({
        recipient_id: recipientId,
        title,
        message,
        type
      })
      .select('*')
      .single();

    if (error) {
      console.error('Failed to save notification:', error);
      return null;
    }

    const mapped = mapNotificationRow(data);
    setNotifications((prev) => [mapped, ...prev]);
    return mapped;
  }, []);

  const markNotificationRead = useCallback(async (notificationId) => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    if (error) {
      console.error('Failed to mark notification read:', error);
      return;
    }

    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
    );
  }, []);

  const admitPatient = async ({
    name,
    mrn,
    dob,
    age,
    gender,
    bloodType,
    ward,
    bedId,
    doctor,
    status,
    vitals,
    allergies,
    risks,
    problem,
    medications = [],
    scanInfo = null
  }) => {
    const admissionLabel = new Date().toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });

    // Only attach bed_id if it exists in public.beds
    const validBedId = bedId && beds.some((b) => b.id === bedId) ? bedId : null;

    const { data: insertedPatient, error: patientError } = await supabase
      .from('patients')
      .insert({
        mrn,
        name,
        dob,
        age,
        gender,
        blood_type: bloodType,
        ward,
        bed_id: validBedId,
        doctor_name: doctor,
        status,
        admission_label: admissionLabel,
        allergies,
        risks,
        vitals
      })
      .select('*')
      .single();

    if (patientError) throw patientError;

    const patientId = insertedPatient.id;

    if (problem?.name) {
      const { error: probErr } = await supabase.from('patient_problems').insert({
        patient_id: patientId,
        icd_code: problem.code || 'R69',
        name: problem.name,
        onset: problem.onset || 'Today (AI Diagnosed)',
        is_primary: true,
        ai_diagnosed: true
      });
      if (probErr) throw probErr;
    }

    if (medications.length > 0) {
      const rxRows = medications.map((m) => ({
        patient_id: patientId,
        medication_name: m.name,
        instructions: m.instructions || '',
        med_type: m.type || 'pill',
        prescriber: doctor,
        status: 'Active'
      }));
      const { error: rxErr } = await supabase.from('prescriptions').insert(rxRows);
      if (rxErr) throw rxErr;
    }

    if (scanInfo?.finding) {
      const { error: scanErr } = await supabase.from('ai_scans').insert({
        patient_id: patientId,
        scan_name: scanInfo.name || 'Clinical Symptom Evaluation',
        scan_type: scanInfo.type || 'Clinical Intake & Physical Examination',
        // Image uploads to Storage are handled in Phase 5; store external HTTP URLs only if provided
        image_url:
          scanInfo.imageUrl && /^https?:\/\//i.test(scanInfo.imageUrl) ? scanInfo.imageUrl : null,
        finding: scanInfo.finding,
        confidence: scanInfo.confidence ?? null,
        icd_code: scanInfo.icdCode || null,
        scan_description: scanInfo.scanDescription || '',
        diagnosis_description: scanInfo.diagnosisDescription || '',
        features: scanInfo.features || [],
        suggested_actions: scanInfo.nextSteps || []
      });
      if (scanErr) throw scanErr;
    }

    if (validBedId) {
      await supabase
        .from('beds')
        .update({
          patient_name: name,
          mrn,
          status: status === 'Critical' ? 'Critical' : status === 'Normal' ? 'Normal' : 'Stable'
        })
        .eq('id', validBedId);
    }

    const { data: fullRow, error: reloadErr } = await supabase
      .from('patients')
      .select('*, patient_problems(*), prescriptions(*), ai_scans(*)')
      .eq('id', patientId)
      .single();

    if (reloadErr) throw reloadErr;

    const mapped = mapPatientRow(fullRow);
    setPatients((prev) => [mapped, ...prev]);
    setSelectedPatientId(mapped.id);

    if (validBedId) {
      setBeds((prev) =>
        prev.map((b) =>
          b.id === validBedId ? { ...b, patientName: name, mrn, status: mapped.status } : b
        )
      );
    }

    await addNotification({
      title: 'New Patient Admitted & Rx Prescribed',
      message: `${name} admitted. Diagnosis: '${problem?.name || 'Evaluation'}'. Prescribed ${medications.length} medications.`,
      type: 'success'
    });

    return mapped;
  };

  const dischargePatient = async (patientId) => {
    const target = patients.find((p) => p.id === patientId);
    if (!target) return;

    const { error } = await supabase
      .from('patients')
      .update({ status: 'Discharged', bed_id: null })
      .eq('id', patientId);

    if (error) throw error;

    if (target.bed && target.bed !== 'Unassigned') {
      const { error: bedErr } = await supabase
        .from('beds')
        .update({ patient_name: null, mrn: null, status: 'Vacant' })
        .eq('id', target.bed);
      if (!bedErr) {
        setBeds((prev) =>
          prev.map((b) =>
            b.id === target.bed ? { ...b, patientName: null, mrn: null, status: 'Vacant' } : b
          )
        );
      }
    }

    setPatients((prev) => {
      const next = prev.filter((p) => p.id !== patientId);
      setSelectedPatientId((curr) => (curr === patientId ? next[0]?.id || null : curr));
      return next;
    });

    await addNotification({
      title: 'Patient Discharged',
      message: `${target.name} (MRN: ${target.mrn}) discharged and bed released.`,
      type: 'info'
    });
  };

  const bookAppointment = (newAppt) => {
    setAppointments(prev => [newAppt, ...prev]);

    setNotifications(prev => [
      {
        id: Date.now(),
        title: "New Appointment & Scanner Booked",
        message: `${newAppt.patientName} booked ${newAppt.type} (${newAppt.scannerType || 'Consultation'}) for ${newAppt.date} at ${newAppt.time}`,
        time: "Just now",
        type: "info"
      },
      ...prev
    ]);
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    const { data, error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', appointmentId)
      .select('*')
      .single();

    if (error) throw error;

    const mapped = mapAppointmentRow(data);
    setAppointments((prev) => prev.map((a) => (a.id === appointmentId ? mapped : a)));
    return mapped;
  };

  const addScheduleEvent = async ({ title, physician, department, date, time, type, location }) => {
    const { data, error } = await supabase
      .from('schedules')
      .insert({
        title,
        physician,
        department,
        schedule_date: date,
        time_window: time,
        event_type: type,
        location: location || `${department} Suite`,
        status: 'Scheduled'
      })
      .select('*')
      .single();

    if (error) throw error;

    const mapped = mapScheduleRow(data);
    setSchedules((prev) => [mapped, ...prev]);

    await addNotification({
      title: 'Schedule Updated',
      message: `'${title}' scheduled for ${date} at ${time}`,
      type: 'success'
    });

    return mapped;
  };

  const openAssignModal = (bedId) => {
    const bed = beds.find(b => b.id === bedId);
    if (bed) {
      setSelectedBed(bed);
      setIsBedModalOpen(true);
    }
  };

  const closeAssignModal = () => {
    setIsBedModalOpen(false);
    setSelectedBed(null);
  };

  const assignBedToPatient = async (bedId, patientName, mrn, status = 'Stable') => {
    const targetBed = beds.find((b) => b.id === bedId);
    const nextStatus = patientName
      ? ['Normal', 'Stable', 'Critical'].includes(status)
        ? status
        : 'Stable'
      : 'Vacant';

    const { data, error } = await supabase
      .from('beds')
      .update({
        patient_name: patientName || null,
        mrn: mrn || null,
        status: nextStatus
      })
      .eq('id', bedId)
      .select('*')
      .single();

    if (error) throw error;

    // Keep patient.bed_id and patient.ward synced if matching patient exists
    if (mrn) {
      const matchedPatient = patients.find((p) => p.mrn === mrn);
      if (matchedPatient) {
        const { error: patErr } = await supabase
          .from('patients')
          .update({ bed_id: bedId, ward: targetBed?.ward || matchedPatient.ward })
          .eq('id', matchedPatient.id);

        if (!patErr) {
          setPatients((prev) =>
            prev.map((p) =>
              p.id === matchedPatient.id
                ? { ...p, bed: bedId, ward: targetBed?.ward || p.ward }
                : p
            )
          );
        }
      }
    } else if (targetBed?.mrn) {
      const previousPatient = patients.find((p) => p.mrn === targetBed.mrn);
      if (previousPatient) {
        await supabase
          .from('patients')
          .update({ bed_id: null })
          .eq('id', previousPatient.id);
        setPatients((prev) =>
          prev.map((p) => (p.id === previousPatient.id ? { ...p, bed: 'Unassigned' } : p))
        );
      }
    }

    const mapped = mapBedRow(data);
    setBeds((prev) => prev.map((b) => (b.id === bedId ? mapped : b)));

    if (patientName) {
      await addNotification({
        title: 'Bed Assigned',
        message: `${patientName} assigned to Bed ${bedId}`,
        type: 'info'
      });
    } else {
      await addNotification({
        title: 'Bed Marked Vacant',
        message: `Bed ${bedId} (${targetBed?.ward || ''}) is now vacant`,
        type: 'info'
      });
    }
    closeAssignModal();
  };

  const openInvoiceModal = (invoice) => {
    setSelectedInvoice(invoice);
    setIsInvoiceModalOpen(true);
  };

  const closeInvoiceModal = () => {
    setIsInvoiceModalOpen(false);
    setSelectedInvoice(null);
  };

  const createInvoice = async ({ patient, dueDate, lineItems }) => {
    const subtotal = lineItems.reduce((acc, item) => acc + item.qty * item.unitPrice, 0);
    const invoiceId = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
    const todayIso = new Date().toISOString().slice(0, 10);

    const { error: invErr } = await supabase.from('invoices').insert({
      id: invoiceId,
      patient_id: patient?.id || null,
      patient_name: patient?.name || 'Patient',
      mrn: patient?.mrn || null,
      dob: patient?.dob || null,
      address: patient?.address || '456 Connaught Place, New Delhi, India 110001',
      subtotal,
      tax: 0,
      insurance_adjustment: 0,
      amount: subtotal,
      status: 'Pending',
      invoice_date: todayIso,
      due_date: dueDate
    });

    if (invErr) throw invErr;

    const itemRows = lineItems.map((item) => ({
      invoice_id: invoiceId,
      cpt_code: item.code || null,
      description: item.description,
      qty: item.qty,
      unit_price: item.unitPrice
    }));

    const { error: itemsErr } = await supabase.from('invoice_line_items').insert(itemRows);
    if (itemsErr) throw itemsErr;

    const { data: fullInv, error: reloadErr } = await supabase
      .from('invoices')
      .select('*, invoice_line_items(*)')
      .eq('id', invoiceId)
      .single();

    if (reloadErr) throw reloadErr;

    const mapped = mapInvoiceRow(fullInv);
    setInvoices((prev) => [mapped, ...prev]);

    await addNotification({
      title: 'New Invoice Generated',
      message: `Invoice ${invoiceId} generated for ${mapped.patientName} (₹${subtotal.toLocaleString('en-IN')})`,
      type: 'success'
    });

    return mapped;
  };

  const recordPayment = async (invoiceId) => {
    const { data, error } = await supabase
      .from('invoices')
      .update({ status: 'Paid' })
      .eq('id', invoiceId)
      .select('*, invoice_line_items(*)')
      .single();

    if (error) throw error;

    const mapped = mapInvoiceRow(data);
    setInvoices((prev) => prev.map((inv) => (inv.id === invoiceId ? mapped : inv)));
    if (selectedInvoice && selectedInvoice.id === invoiceId) {
      setSelectedInvoice(mapped);
    }

    await addNotification({
      title: 'Payment Recorded',
      message: `Payment received for ${invoiceId}`,
      type: 'success'
    });
    return mapped;
  };

  const addPrescription = async (patientId, med) => {
    const { data, error } = await supabase
      .from('prescriptions')
      .insert({
        patient_id: patientId,
        medication_name: med.name,
        dosage: med.dosage || null,
        frequency: med.frequency || null,
        instructions: med.instructions || '',
        med_type: med.type || 'pill',
        prescriber: med.prescriber || loggedInUser?.name || 'Dr. S. Chen',
        start_date: med.startDate || null,
        end_date: med.endDate || null,
        status: 'Active'
      })
      .select('*')
      .single();

    if (error) throw error;

    const mappedMed = {
      id: data.id,
      name: data.medication_name,
      dosage: data.dosage || '',
      frequency: data.frequency || '',
      instructions: data.instructions || '',
      type: data.med_type || 'pill',
      prescriber: data.prescriber || '',
      status: data.status || 'Active',
      startDate: data.start_date || null,
      endDate: data.end_date || null
    };

    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId ? { ...p, medications: [mappedMed, ...(p.medications || [])] } : p
      )
    );

    await addNotification({
      title: 'Prescription Authorized',
      message: `${mappedMed.name} added to patient chart.`,
      type: 'success'
    });

    return mappedMed;
  };

  const saveAiScanResult = async (patientId, scanResult) => {
    const safeHttpUrl =
      scanResult.imageUrl && /^https?:\/\//i.test(scanResult.imageUrl)
        ? scanResult.imageUrl
        : null;

    const { data, error } = await supabase
      .from('ai_scans')
      .insert({
        patient_id: patientId,
        scan_name: scanResult.name || 'Imported Scanner Image',
        scan_type: scanResult.type || 'Diagnostic Scan',
        image_url: safeHttpUrl,
        finding: scanResult.finding,
        confidence: scanResult.confidence ?? null,
        icd_code: scanResult.icdCode || null,
        dataset_used: scanResult.datasetUsed || null,
        scan_description: scanResult.scanDescription || '',
        diagnosis_description: scanResult.diagnosisDescription || '',
        features: scanResult.features || [],
        suggested_actions: scanResult.nextSteps || []
      })
      .select('*')
      .single();

    if (error) throw error;

    const mappedScan = {
      id: data.id,
      name: data.scan_name || data.scan_type,
      type: data.scan_type,
      imageUrl: scanResult.imageUrl || data.image_url || null,
      storagePath: data.storage_path || null,
      finding: data.finding,
      confidence: data.confidence != null ? Number(data.confidence) : null,
      icdCode: data.icd_code || 'J18.9',
      datasetUsed: data.dataset_used || null,
      scanDescription: data.scan_description || '',
      diagnosisDescription: data.diagnosis_description || '',
      features: data.features || [],
      nextSteps: data.suggested_actions || [],
      confirmed: Boolean(data.confirmed)
    };

    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, scanInfo: mappedScan } : p))
    );

    await addNotification({
      title: 'AI Vision Scan Saved',
      message: `Diagnosis: '${mappedScan.finding}' (${mappedScan.confidence ?? 0}% confidence)`,
      type: 'success'
    });

    return mappedScan;
  };

  const confirmAiDiagnosis = async (patientId, diagnosisTitle, code = 'J18.9', scanId = null) => {
    const targetPatient = patients.find((p) => p.id === patientId);
    if (!targetPatient) return;

    const generatedRx = getDiagnosisPrescription(diagnosisTitle);

    const problemExists = (targetPatient.problems || []).some(
      (pr) => pr.name.toLowerCase() === diagnosisTitle.toLowerCase()
    );

    if (!problemExists) {
      const { error: probErr } = await supabase.from('patient_problems').insert({
        patient_id: patientId,
        icd_code: code,
        name: diagnosisTitle,
        onset: 'Today (AI Diagnosed & Confirmed)',
        is_primary: true,
        ai_diagnosed: true
      });
      if (probErr) throw probErr;
    }

    const existingMedNames = new Set(
      (targetPatient.medications || []).map((m) => m.name.toLowerCase())
    );
    const uniqueRx = generatedRx.filter((rx) => !existingMedNames.has(rx.name.toLowerCase()));

    if (uniqueRx.length > 0) {
      const rxRows = uniqueRx.map((rx) => ({
        patient_id: patientId,
        medication_name: rx.name,
        instructions: rx.instructions || '',
        med_type: rx.type || 'pill',
        prescriber: loggedInUser?.name || targetPatient.doctor || 'Dr. S. Chen',
        status: 'Active'
      }));
      const { error: rxErr } = await supabase.from('prescriptions').insert(rxRows);
      if (rxErr) throw rxErr;
    }

    // Only update ai_scans when scanId is a real UUID (preset IDs like 'sample-1' are skipped)
    if (scanId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(scanId)) {
      await supabase
        .from('ai_scans')
        .update({ confirmed: true, confirmed_at: new Date().toISOString() })
        .eq('id', scanId);
    }

    const { data: refreshed, error: refreshErr } = await supabase
      .from('patients')
      .select('*, patient_problems(*), prescriptions(*), ai_scans(*)')
      .eq('id', patientId)
      .single();

    if (refreshErr) throw refreshErr;

    const mapped = mapPatientRow(refreshed);
    // Preserve in-memory preview image URL if the scan was uploaded locally before Phase 5 Storage
    if (targetPatient.scanInfo?.imageUrl && !mapped.scanInfo?.imageUrl) {
      mapped.scanInfo = { ...mapped.scanInfo, imageUrl: targetPatient.scanInfo.imageUrl };
    }
    setPatients((prev) => prev.map((p) => (p.id === patientId ? mapped : p)));

    await addNotification({
      title: 'Diagnosis & Prescription Confirmed',
      message: `Confirmed '${diagnosisTitle}' for ${targetPatient.name}. Added ${uniqueRx.length} Rx medications.`,
      type: 'success'
    });

    return mapped;
  };

  const addClinicalNote = async (patientId, noteText) => {
    if (!noteText.trim()) return;
    const targetPatient = patients.find((p) => p.id === patientId);

    const { data, error } = await supabase
      .from('clinical_notes')
      .insert({
        patient_id: patientId,
        author_id: session?.user?.id || null,
        author_name: loggedInUser?.name || 'Attending Physician',
        note_text: noteText.trim()
      })
      .select('*')
      .single();

    if (error) throw error;

    const mappedNote = {
      id: data.id,
      patientId: data.patient_id,
      authorId: data.author_id,
      authorName: data.author_name,
      noteText: data.note_text,
      createdAt: data.created_at
    };

    setClinicalNotes((prev) => [mappedNote, ...prev]);

    await addNotification({
      title: 'Clinical Note Added',
      message: `Note added for ${targetPatient?.name || 'patient'} by ${mappedNote.authorName}`,
      type: 'info'
    });

    setIsNewNoteModalOpen(false);
    return mappedNote;
  };

  const sendPatientMessage = (text) => {
    if (!text.trim()) return;
    const userMsg = { sender: "user", text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setChatMessages(prev => [...prev, userMsg]);

    setTimeout(() => {
      let reply = `Thank you ${loggedInUser ? loggedInUser.name.split(' ')[0] : ''}. Dr. Chen's care team has received your message and updated your chart.`;
      if (text.toLowerCase().includes("pain") || text.toLowerCase().includes("fever")) {
        reply = "I understand you're experiencing symptoms. Please monitor your temperature and take your prescribed medication. If symptoms worsen, contact emergency care immediately.";
      } else if (text.toLowerCase().includes("appointment") || text.toLowerCase().includes("reschedule") || text.toLowerCase().includes("scan")) {
        reply = "Your scanner reservation request has been processed and saved across Patient, Doctor, and Admin regions.";
      }
      setChatMessages(prev => [...prev, { sender: "assistant", text: reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    }, 1000);
  };

  return (
    <AppContext.Provider
      value={{
        session,
        profile,
        authLoading,
        authError,
        setAuthError,
        signIn,
        signUpPatient,
        signOut,
        currentRole,
        setCurrentRole: switchRole,
        loggedInUser,
        activeAdminTab,
        setActiveAdminTab,
        activeDoctorTab,
        setActiveDoctorTab,
        activePatientTab,
        setActivePatientTab,
        dataLoading,
        dataError,
        loadStaffData,
        patients,
        setPatients,
        admitPatient,
        dischargePatient,
        addPrescription,
        selectedPatient,
        selectedPatientId,
        setSelectedPatientId,
        beds,
        invoices,
        createInvoice,
        appointments,
        bookAppointment,
        updateAppointmentStatus,
        schedules,
        addScheduleEvent,
        clinicalReports,
        clinicalNotes,
        saveAiScanResult,
        selectedBed,
        isBedModalOpen,
        openAssignModal,
        closeAssignModal,
        assignBedToPatient,
        selectedInvoice,
        isInvoiceModalOpen,
        openInvoiceModal,
        closeInvoiceModal,
        recordPayment,
        confirmAiDiagnosis,
        aiDiagnosticModel,
        notifications,
        setNotifications,
        addNotification,
        markNotificationRead,
        isNewNoteModalOpen,
        setIsNewNoteModalOpen,
        addClinicalNote,
        isPatientChatOpen,
        setIsPatientChatOpen,
        chatMessages,
        sendPatientMessage,
        isMobilePreview,
        setIsMobilePreview
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
