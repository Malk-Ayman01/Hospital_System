



// import React, { useEffect, useState } from 'react';
// import {
//   FileText,
//   Printer,
//   CalendarDays,
//   UserRound,
// } from 'lucide-react';
// import { getMyMedicalHistory } from '../../services/medicalRecordsService';

// export default function Prescriptions() {
//   const [prescriptions, setPrescriptions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     const fetchPrescriptions = async () => {
//       try {
//         setLoading(true);
//         setError('');

//         const response = await getMyMedicalHistory();
//         setPrescriptions(response.data || []);
//       } catch (err) {
//         setError(err.message || 'حدث خطأ أثناء تحميل الروشتات');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchPrescriptions();
//   }, []);

//   const formatDate = (date) => {
//     return new Date(date).toLocaleDateString('ar-EG', {
//       year: 'numeric',
//       month: 'long',
//       day: 'numeric',
//     });
//   };

//   const handlePrint = () => {
//     window.print();
//   };

//   return (
//     <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

//       <div className="flex items-center gap-3">
//         <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
//           <FileText className="h-5 w-5" />
//         </div>

//         <div>
//           <h2 className="text-lg font-bold text-dark">
//             الروشتات الطبية الإلكترونية
//           </h2>

//           <p className="mt-1 text-xs text-slate-400">
//             راجع الروشتات والأدوية الموصوفة لك
//           </p>
//         </div>
//       </div>

//       {loading ? (
//         <p className="mt-6 text-center text-sm text-slate-500">
//           جاري تحميل الروشتات...
//         </p>
//       ) : error ? (
//         <p className="mt-6 text-center text-sm text-red-500">
//           {error}
//         </p>
//       ) : prescriptions.length === 0 ? (
//         <p className="mt-6 text-center text-sm text-slate-500">
//           لا توجد روشتات طبية حتى الآن.
//         </p>
//       ) : (
//         <div className="mt-6 space-y-4">
//           {prescriptions.map((prescription) => (
//             <div
//               key={prescription._id}
//               className="rounded-xl border border-slate-200 bg-slate-50/70 px-5 py-4 sm:px-6"
//             >
//               <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">

//                 <div>
//                   <h3 className="text-base font-bold text-dark">
//                     {prescription.diagnosis || 'روشتة طبية'}
//                   </h3>

//                   <p className="mt-2 text-sm text-slate-500">
//                     {prescription.medicalHistory || ''}
//                   </p>

//                   <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
//                     <span className="flex items-center gap-1.5">
//                       <UserRound className="h-3.5 w-3.5 text-primary" />
//                       {prescription.doctorId?.specialty || 'غير محدد'}
//                     </span>

//                     <span className="flex items-center gap-1.5">
//                       <CalendarDays className="h-3.5 w-3.5 text-primary" />
//                       {formatDate(prescription.createdAt)}
//                     </span>
//                   </div>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={handlePrint}
//                   className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
//                 >
//                   <Printer className="h-4 w-4" />
//                   طباعة الروشتة
//                 </button>
//               </div>

//               <div className="mt-4 border-t border-slate-200 pt-4">
//                 <h4 className="mb-3 font-bold text-dark">
//                   الأدوية الموصوفة
//                 </h4>

//                 {prescription.prescriptions?.length > 0 ? (
//                   <ul className="space-y-2">
//                     {prescription.prescriptions.map((medicine, index) => (
//                       <li
//                         key={index}
//                         className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700"
//                       >
//                         {medicine}
//                       </li>
//                     ))}
//                   </ul>
//                 ) : (
//                   <p className="text-sm text-slate-400">
//                     لا توجد أدوية مسجلة.
//                   </p>
//                 )}
//               </div>

//               {prescription.notes && (
//                 <div className="mt-4 rounded-lg border border-sky-100 bg-sky-50 p-4">
//                   <h4 className="font-bold text-dark">
//                     تعليمات وملاحظات الطبيب
//                   </h4>
//                   <p className="mt-2 text-sm leading-7 text-slate-600">
//                     {prescription.notes}
//                   </p>
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>
//       )}

//     </section>
//   );
// }



import React, { useEffect, useState } from 'react';
import {
  FileText,
  Printer,
  CalendarDays,
  UserRound,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { getMyMedicalHistory } from '../../services/medicalRecordsService';

export default function Prescriptions() {
  const [records, setRecords] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        setLoading(true);
        const response = await getMyMedicalHistory();
        setRecords(response.data || []);
      } catch (err) {
        setError(err.message || 'حدث خطأ أثناء تحميل الروشتات');
      } finally {
        setLoading(false);
      }
    };

    fetchPrescriptions();
  }, []);

  const doctors = Object.values(
    records.reduce((groups, record) => {
      const doctor = record.doctorId;
      if (!doctor?._id) return groups;

      if (!groups[doctor._id]) {
        groups[doctor._id] = {
          id: doctor._id,
          name: doctor.userId?.fullName || 'طبيب غير معروف',
          specialty: doctor.specialty || 'غير محدد',
          prescriptions: [],
        };
      }

      groups[doctor._id].prescriptions.push(record);
      return groups;
    }, {})
  );

  const activeDoctor = doctors.find(
    (doctor) => doctor.id === selectedDoctor
  );

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  if (loading) {
    return <p className="text-center text-slate-500">جاري تحميل الروشتات...</p>;
  }

  if (error) {
    return <p className="text-center text-red-500">{error}</p>;
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
          <FileText className="h-5 w-5" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-dark">
            الروشتات الطبية الإلكترونية
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            اختار الطبيب لعرض جميع الروشتات الخاصة به
          </p>
        </div>
      </div>

      {doctors.length === 0 ? (
        <p className="mt-8 text-center text-sm text-slate-500">
          لا توجد روشتات طبية حتى الآن.
        </p>
      ) : !activeDoctor ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {doctors.map((doctor) => (
            <button
              key={doctor.id}
              type="button"
              onClick={() => setSelectedDoctor(doctor.id)}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5 text-right transition hover:border-primary hover:bg-secondary/40"
            >
              <div>
                <h3 className="font-bold text-dark">
                  د. {doctor.name}
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  {doctor.specialty}
                </p>
                <p className="mt-3 text-xs font-semibold text-primary">
                  {doctor.prescriptions.length} روشتة طبية
                </p>
              </div>

              <ChevronDown className="h-5 w-5 text-primary" />
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <button
            type="button"
            onClick={() => setSelectedDoctor(null)}
            className="mb-5 flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <ChevronUp className="h-4 w-4" />
            العودة إلى قائمة الأطباء
          </button>

          <div className="mb-5 rounded-xl bg-secondary p-4">
            <h3 className="font-bold text-dark">
              د. {activeDoctor.name}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {activeDoctor.specialty}
            </p>
          </div>

          <div className="space-y-4">
            {activeDoctor.prescriptions.map((record) => (
              <div
                key={record._id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-5"
              >
                <h4 className="font-bold text-dark">
                  {record.diagnosis || 'روشتة طبية'}
                </h4>

                <p className="mt-2 text-sm text-slate-500">
                  {record.medicalHistory}
                </p>

                <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays className="h-4 w-4 text-primary" />
                  {formatDate(record.createdAt)}
                </p>

                <div className="mt-4 border-t border-slate-200 pt-4">
                  <h5 className="mb-3 font-bold text-dark">
                    الأدوية الموصوفة
                  </h5>

                  {record.prescriptions?.length ? (
                    <ul className="space-y-2">
                      {record.prescriptions.map((medicine, index) => (
                        <li
                          key={index}
                          className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700"
                        >
                          {medicine}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-400">
                      لا توجد أدوية مسجلة.
                    </p>
                  )}
                </div>

                {record.notes && (
                  <div className="mt-4 rounded-lg border border-sky-100 bg-sky-50 p-4">
                    <h5 className="font-bold text-dark">
                      تعليمات وملاحظات الطبيب
                    </h5>
                    <p className="mt-2 text-sm leading-7 text-slate-600">
                      {record.notes}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
                >
                  <Printer className="h-4 w-4" />
                  طباعة الروشتة
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
