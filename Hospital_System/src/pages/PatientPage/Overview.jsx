

// import React, { useEffect, useState } from 'react';
// import {
//   Clock,
//   CheckCircle2,
//   Calendar,
//   FileText,
// } from 'lucide-react';
// import { getMyAppointments } from '../../services/appointmentsService';
// import { getMyMedicalHistory } from '../../services/medicalHistoryService';

// export default function Overview() {
//   const [appointment, setAppointment] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [prescriptionCount, setPrescriptionCount] = useState(0);

//   useEffect(() => {
//     const fetchAppointment = async () => {
//       try {
//         const response = await getMyAppointments();
//         const appointments = response.data || [];

//         const upcoming = appointments
//           .filter(
//             (item) =>
//               item.status !== 'completed' &&
//               item.status !== 'cancelled' &&
//               new Date(item.startAt) >= new Date()
//           )
//           .sort(
//             (a, b) =>
//               new Date(a.startAt) - new Date(b.startAt)
//           );

//         setAppointment(upcoming[0] || null);
//       } catch (err) {
//         setError(err.message || 'تعذر تحميل الموعد');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchAppointment();

    
//   }, []);

//   const formatDateTime = (date) =>
//     new Date(date).toLocaleString('ar-EG', {
//       day: 'numeric',
//       month: 'long',
//       year: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit',
//     });

//   return (
//     <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

//       {/* Upcoming Appointment */}
//       <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
//         <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
//           <Calendar className="h-5 w-5" />
//         </div>

//         <p className="mt-5 text-sm font-medium text-slate-400">
//           الموعد القادم
//         </p>

//         {loading ? (
//           <p className="mt-3 text-sm text-slate-500">
//             جاري تحميل الموعد...
//           </p>
//         ) : error ? (
//           <p className="mt-3 text-sm text-red-500">{error}</p>
//         ) : appointment ? (
//           <>
//             <h2 className="mt-2 text-xl font-bold text-dark">
//               {appointment.doctorId?.specialty || 'موعد طبي'}
//             </h2>

//             <p className="mt-2 text-sm text-slate-500">
//               {appointment.doctorId?.userId?.fullName || 'الطبيب'}
//             </p>

//             <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-primary">
//               <Clock className="h-4 w-4 shrink-0" />
//               <span>{formatDateTime(appointment.startAt)}</span>
//             </div>
//           </>
//         ) : (
//           <p className="mt-3 text-sm text-slate-500">
//             لا يوجد موعد قادم
//           </p>
//         )}
//       </div>

//       {/* Active Prescriptions */}
//       <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
//         <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
//           <FileText className="h-5 w-5" />
//         </div>

//         <p className="mt-5 text-sm font-medium text-slate-400">
//           الروشتات النشطة
//         </p>

//         <h2 className="mt-2 text-xl font-bold text-dark">
//           2 روشتة إلكترونية
//         </h2>

//         <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
//           <CheckCircle2 className="h-4 w-4 shrink-0" />
//           <span>سارية الصرف</span>
//         </div>
//       </div>

//     </div>
//   );
// }


import React, { useEffect, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  Calendar,
  FileText,
} from 'lucide-react';

import { getMyAppointments } from '../../services/appointmentsService';
import { getMyMedicalHistory } from '../../services/medicalRecordsService';

export default function Overview() {
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [prescriptionCount, setPrescriptionCount] = useState(0);
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appointmentsResponse, historyResponse] = await Promise.all([
          getMyAppointments(),
          getMyMedicalHistory(),
        ]);

        // Upcoming appointment
        const appointments = appointmentsResponse.data || [];

        const upcoming = appointments
          .filter(
            (item) =>
              item.status !== 'completed' &&
              item.status !== 'cancelled' &&
              new Date(item.startAt) >= new Date()
          )
          .sort(
            (a, b) =>
              new Date(a.startAt) - new Date(b.startAt)
          );

        setAppointment(upcoming[0] || null);

        // Actual prescriptions count
        const records = historyResponse.data || [];

        const count = records.filter(
          (record) =>
            Array.isArray(record.prescriptions) &&
            record.prescriptions.length > 0
        ).length;

        setPrescriptionCount(count);

      } catch (err) {
        setError(err.message || 'تعذر تحميل البيانات');
      } finally {
        setLoading(false);
        setPrescriptionsLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatDateTime = (date) =>
    new Date(date).toLocaleString('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

      {/* Upcoming Appointment */}
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
          <Calendar className="h-5 w-5" />
        </div>

        <p className="mt-5 text-sm font-medium text-slate-400">
          الموعد القادم
        </p>

        {loading ? (
          <p className="mt-3 text-sm text-slate-500">
            جاري تحميل الموعد...
          </p>
        ) : error ? (
          <p className="mt-3 text-sm text-red-500">{error}</p>
        ) : appointment ? (
          <>
            <h2 className="mt-2 text-xl font-bold text-dark">
              {appointment.doctorId?.specialty || 'موعد طبي'}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {appointment.doctorId?.userId?.fullName || 'الطبيب'}
            </p>

            <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-primary">
              <Clock className="h-4 w-4 shrink-0" />
              <span>{formatDateTime(appointment.startAt)}</span>
            </div>
          </>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            لا يوجد موعد قادم
          </p>
        )}
      </div>

      {/* Active Prescriptions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
          <FileText className="h-5 w-5" />
        </div>

        <p className="mt-5 text-sm font-medium text-slate-400">
          الروشتات النشطة
        </p>

        <h2 className="mt-2 text-xl font-bold text-dark">
          {prescriptionsLoading
            ? 'جاري التحميل...'
            : `${prescriptionCount} روشتة إلكترونية`}
        </h2>

        <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>سارية الصرف</span>
        </div>
      </div>

    </div>
  );
}


