import React, { useState } from 'react';
import { demoDoctors } from '../../data/mockData';

const STATUS_STYLES = {
  'On Duty': 'bg-green-100 text-green-800 border-green-200',
  'On Call': 'bg-amber-100 text-amber-800 border-amber-200',
  'Off Duty': 'bg-slate-100 text-slate-600 border-slate-200'
};

export default function DoctorManagement() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = demoDoctors.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.specialty.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const onDuty = demoDoctors.filter((d) => d.status === 'On Duty').length;
  const totalAssigned = demoDoctors.reduce((sum, d) => sum + d.assignedPatients, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-on-surface">Doctor Management</h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Staff roster, duty status, and patient assignments.
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-sm">search</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search doctors…"
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-outline-variant rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-outline-variant rounded-md px-3 py-1.5 text-xs font-semibold focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="On Duty">On Duty</option>
            <option value="On Call">On Call</option>
            <option value="Off Duty">Off Duty</option>
          </select>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-outline-variant/40 rounded-lg p-4 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Total Doctors</div>
          <div className="text-2xl font-bold text-on-surface mt-1">{demoDoctors.length}</div>
        </div>
        <div className="bg-white border border-outline-variant/40 rounded-lg p-4 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">On Duty Now</div>
          <div className="text-2xl font-bold text-green-700 mt-1">{onDuty}</div>
        </div>
        <div className="bg-white border border-outline-variant/40 rounded-lg p-4 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Patients Assigned</div>
          <div className="text-2xl font-bold text-on-surface mt-1">{totalAssigned}</div>
        </div>
      </div>

      {/* Roster table */}
      <div className="bg-white border border-outline-variant/40 rounded-lg overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-outline-variant/40 bg-slate-50 text-on-surface-variant uppercase font-bold text-[10px]">
                <th className="p-3.5">Doctor</th>
                <th className="p-3.5">Specialty</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Duty Status</th>
                <th className="p-3.5">Shift</th>
                <th className="p-3.5 text-center">Patients</th>
                <th className="p-3.5">Contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20 text-on-surface">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-800 text-amber-300 font-bold text-[10px] flex items-center justify-center uppercase">
                        {d.name.replace('Dr. ', '').charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-sm">{d.name}</div>
                        <div className="text-[10px] text-on-surface-variant">★ {d.rating} rating</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 font-semibold text-on-surface-variant">{d.specialty}</td>
                  <td className="p-3.5">{d.role}</td>
                  <td className="p-3.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_STYLES[d.status]}`}>
                      {d.status}
                    </span>
                  </td>
                  <td className="p-3.5 font-data-tabular text-on-surface-variant">{d.shift}</td>
                  <td className="p-3.5 text-center font-bold font-data-tabular">{d.assignedPatients}</td>
                  <td className="p-3.5 text-on-surface-variant">
                    <div>{d.email}</div>
                    <div className="text-[10px]">{d.phone}</div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-on-surface-variant">
                    No doctors match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[10px] text-on-surface-variant">
        Note: doctor roster shown from sample data for this preview.
      </p>
    </div>
  );
}
