

import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useNavigate } from 'react-router-dom';

export default function PatientHeader() {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await apiRequest('/patients/profile');
        setPatient(response.data);
      } catch (error) {
        console.error('Failed to load patient profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  return (
    <header className="flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-dark sm:text-3xl">
          مرحباً بك، {loading ? '...' : patient?.userId?.fullName || 'المريض'}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          رقم الملف الطبي:
          <span dir="ltr" className="mr-1 font-semibold text-primary">
            {loading ? '...' : patient?.medicalFileNumber || 'غير متاح'}
          </span>
        </p>
      </div>

      <button
  type="button"
  onClick={() => navigate('/appointment')}
  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-sky-700 active:scale-[0.99]"
>
  <Plus className="h-4 w-4 stroke-[2.5]" />
  <span>حجز موعد جديد</span>
</button>
    </header>
  );
}

