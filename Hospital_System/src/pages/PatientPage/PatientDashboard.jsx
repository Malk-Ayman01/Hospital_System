
import React, { useState } from 'react';

// Shared Components
import PatientHeader from '../../components/Patient/PatientHeader';
import PatientNavigation from '../../components/Patient/PatientNavigation';

// Dashboard Pages
import Overview from './Overview';
import Appointments from './Appointments';
import Prescriptions from './Prescriptions';

export default function PatientDashboard() {

  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#fafafc] px-6 py-10 font-sans text-slate-900 md:px-14"
    >

      <div className="mx-auto max-w-6xl">

        {/* Patient Header */}
        <PatientHeader />

        {/* Dashboard Navigation */}
        <PatientNavigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Dashboard Content */}
        <main className="mt-8">

          {activeTab === 'overview' && (
            <Overview />
          )}

          {activeTab === 'appointments' && (
            <Appointments />
          )}

          {activeTab === 'records' && (
            <Prescriptions />
          )}

          {/* {activeTab === 'labs' && (
            <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

              <h2 className="text-lg font-bold text-dark">
                التحاليل والأشعة
              </h2>

              <p className="mt-3 text-sm text-slate-500">
                سيتم تجهيز هذا القسم لاحقًا.
              </p>

            </section>
          )} */}

        </main>

      </div>

    </div>
  );
}
