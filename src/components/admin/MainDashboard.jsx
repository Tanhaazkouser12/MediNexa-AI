
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import AddPatientModal from '../doctor/AddPatientModal';

export default function MainDashboard() {
  const {
    patients = [],
    beds = [],
    appointments = [],
    setActiveAdminTab,
    setSelectedPatientId
  } = useApp();

  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false);

  const criticalPatients = patients.filter(
    patient => patient.status === 'Critical'
  ).length;

  const vacantBeds = beds.filter(
    bed => bed.status === 'Vacant'
  ).length;

  const occupiedBeds = beds.length - vacantBeds;

  const handleExport = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(patients, null, 2));

    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `medinexa_operations_report_${new Date().toISOString().slice(0, 10)}.json`
    );

    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const statCards = [
    {
      title: 'Admitted Patients',
      value: patients.length,
      icon: 'groups',
      color: 'text-teal-700',
      background: 'bg-teal-50'
    },
    {
      title: 'Critical Patients',
      value: criticalPatients,
      icon: 'emergency',
      color: 'text-red-600',
      background: 'bg-red-50'
    },
    {
      title: 'Total Beds',
      value: beds.length,
      icon: 'bed',
      color: 'text-blue-700',
      background: 'bg-blue-50'
    },
    {
      title: 'Available Beds',
      value: vacantBeds,
      icon: 'bedroom_parent',
      color: 'text-emerald-700',
      background: 'bg-emerald-50'
    }
  ];

  return (
    <div className="space-y-7 animate-in fade-in duration-300">

      {/* Dashboard heading */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-teal-700 mb-1">
            MEDINEXA AI / ADMINISTRATION
          </p>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Hospital Overview
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Monitor hospital operations, patients and resources.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setIsAddPatientOpen(true)}
            className="px-4 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition-colors flex items-center gap-2 shadow-sm"
          >
            <span className="material-symbols-outlined text-lg">
              person_add
            </span>
            Add Patient
          </button>

          <button
            onClick={handleExport}
            className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-lg">
              download
            </span>
            Export Report
          </button>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-800">
            Hospital Statistics
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Current patient and bed information
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {statCards.map(card => (
            <div
              key={card.title}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className={`w-11 h-11 rounded-xl ${card.background} ${card.color} flex items-center justify-center`}>
                  <span className="material-symbols-outlined text-2xl">
                    {card.icon}
                  </span>
                </div>

                <span className="text-3xl font-bold text-slate-900 tabular-nums">
                  {card.value}
                </span>
              </div>

              <p className="text-sm font-semibold text-slate-600 mt-5">
                {card.title}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bed occupancy */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h3 className="font-bold text-slate-800">Bed Occupancy</h3>
            <p className="text-sm text-slate-500 mt-1">
              Overview of hospital bed availability
            </p>
          </div>

          <button
            onClick={() => setActiveAdminTab('records')}
            className="text-sm font-semibold text-teal-700 hover:underline"
          >
            Manage Patients
          </button>
        </div>

        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-600">Occupied: {occupiedBeds}</span>
          <span className="font-semibold text-slate-800">
            {beds.length ? Math.round((occupiedBeds / beds.length) * 100) : 0}%
          </span>
        </div>

        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-600 rounded-full transition-all"
            style={{
              width: `${beds.length ? (occupiedBeds / beds.length) * 100 : 0}%`
            }}
          />
        </div>

        <p className="text-xs text-slate-500 mt-3">
          {vacantBeds} beds currently available out of {beds.length} total beds.
        </p>
      </section>

      {/* Recent admissions */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800">Recent Admissions</h3>
            <p className="text-xs text-slate-500 mt-1">
              Latest patient records
            </p>
          </div>

          <button
            onClick={() => setActiveAdminTab('records')}
            className="text-sm font-semibold text-teal-700 hover:underline"
          >
            View All
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[650px]">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Patient</th>
                <th className="px-5 py-3">Ward / Bed</th>
                <th className="px-5 py-3">Doctor</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Admission Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {patients.slice(0, 5).map(patient => (
                <tr
                  key={patient.id}
                  onClick={() => {
                    setSelectedPatientId(patient.id);
                    setActiveAdminTab('records');
                  }}
                  className="hover:bg-teal-50/50 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-slate-800">
                      {patient.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      MRN: {patient.mrn}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {patient.ward || 'Unassigned'} / {patient.bed || '—'}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {patient.doctor || 'Not assigned'}
                  </td>

                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      patient.status === 'Critical'
                        ? 'bg-red-100 text-red-700'
                        : patient.status === 'Stable'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {patient.status || 'Unknown'}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-500">
                    {patient.admissionDate || '—'}
                  </td>
                </tr>
              ))}

              {patients.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-5 py-8 text-center text-sm text-slate-500">
                    No patient records available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Appointments */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800">Appointments</h3>
            <p className="text-xs text-slate-500 mt-1">
              Recent scheduled appointments
            </p>
          </div>

          <button
            onClick={() => setActiveAdminTab('schedules')}
            className="text-sm font-semibold text-teal-700 hover:underline"
          >
            View Schedule
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {appointments.slice(0, 4).map(appointment => (
            <div
              key={appointment.id}
              className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {appointment.patientName || 'Patient'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {appointment.type || 'Appointment'}
                  {' · '}
                  {appointment.doctor || 'Doctor not assigned'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500">
                  {appointment.date || appointment.appointmentDate || 'Date not set'}
                  {appointment.time ? ` · ${appointment.time}` : ''}
                </span>

                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  appointment.status === 'Confirmed'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}>
                  {appointment.status || 'Pending'}
                </span>
              </div>
            </div>
          ))}

          {appointments.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-slate-500">
              No appointments available.
            </p>
          )}
        </div>
      </section>

      {/* Add Patient Modal */}
      <AddPatientModal
        isOpen={isAddPatientOpen}
        onClose={() => setIsAddPatientOpen(false)}
      />

    </div>
  );
}
