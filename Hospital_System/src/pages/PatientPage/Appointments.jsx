

import React, { useEffect, useState } from 'react';
import { Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { getMyAppointments } from '../../services/appointmentsService';

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await getMyAppointments();
        setAppointments(response.data || []);
      } catch (err) {
        setError(err.message || 'حدث خطأ أثناء تحميل المواعيد');
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
    });

  const statusLabels = {
    pending: 'قيد الانتظار',
    confirmed: 'مؤكد',
    completed: 'مكتمل',
    cancelled: 'ملغي',
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
          <Calendar className="h-5 w-5" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-dark">
            مواعيدك الحالية والسابقة
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            تابع مواعيدك الطبية وحالات الحجز
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {loading ? (
          <p className="py-6 text-center text-sm text-slate-500">
            جاري تحميل المواعيد...
          </p>
        ) : error ? (
          <p className="py-6 text-center text-sm text-red-500">{error}</p>
        ) : appointments.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            لا توجد مواعيد حاليًا
          </p>
        ) : (
          appointments.map((appointment) => (
            <div
              key={appointment._id}
              className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6"
            >
              <div>
                <h3 className="text-base font-bold text-dark">
                  {appointment.reason || 'موعد طبي'}
                  {' - '}
                  {appointment.doctorId?.userId?.fullName || 'الطبيب'}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  {appointment.doctorId?.specialty || ''}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-primary" />
                    {formatDate(appointment.startAt)}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    {formatTime(appointment.startAt)}
                  </span>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-2 text-xs font-semibold text-primary">
                <CheckCircle2 className="h-4 w-4" />
                {statusLabels[appointment.status] || appointment.status}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
