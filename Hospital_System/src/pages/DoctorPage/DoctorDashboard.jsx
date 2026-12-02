



import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  PieChart,
  ListOrdered,
  UserRound,
  FilePlus2,
  ArrowLeft,
} from "lucide-react";

import { getDoctorDashboardData } from "../../services/doctorService";
import { updateAppointmentStatus } from "../../services/appointmentsService";

export default function DoctorDashboard() {
  const [dashboardData, setDashboardData] = useState({
    doctor: null,
    stats: [],
    patients: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [calling, setCalling] = useState(false);
  const [callMessage, setCallMessage] = useState("");
  const [callError, setCallError] = useState("");

  const navigate = useNavigate();

  // Get dashboard data
  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const data = await getDoctorDashboardData();

        setDashboardData(data);
      } catch (err) {
        console.error(err);
        setError("حدث خطأ أثناء تحميل البيانات");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const { doctor, stats, patients } = dashboardData;

  // Get the nearest upcoming booked appointment
  const nextAppointment = patients
    ?.filter(
      (appointment) =>
        appointment.status === "booked" &&
        new Date(appointment.startAt) > new Date()
    )
    .sort(
      (a, b) =>
        new Date(a.startAt) - new Date(b.startAt)
    )[0];

  // Open consultation room - existing functionality
  const handleOpenConsultation = async () => {
    try {
      await updateAppointmentStatus(
        nextAppointment._id,
        "in_progress"
      );

      localStorage.setItem(
        "currentConsultation",
        JSON.stringify({
          ...nextAppointment,
          status: "in_progress",
        })
      );

      navigate("/doctor/consultation", {
        state: {
          appointmentId: nextAppointment._id,
          appointment: {
            ...nextAppointment,
            status: "in_progress",
          },
        },
      });
    } catch (err) {
      console.error(err);
      alert("حدث خطأ أثناء فتح غرفة الكشف. حاول مرة أخرى.");
    }
  };

  // Call next patient
  const handleCallNextPatient = async () => {
    if (!nextAppointment || calling) return;

    try {
      setCalling(true);
      setCallMessage("");
      setCallError("");

      await updateAppointmentStatus(
        nextAppointment._id,
        "called"
      );

      // Update local appointments
      setDashboardData((prev) => ({
        ...prev,
        patients: prev.patients.map((appointment) =>
          appointment._id === nextAppointment._id
            ? {
                ...appointment,
                status: "called",
              }
            : appointment
        ),
      }));

      setCallMessage(
        `تم استدعاء المريض ${
          nextAppointment.patientId?.userId?.fullName || ""
        } بنجاح، وتم إرسال الإشعار للاستقبال.`
      );
    } catch (err) {
      console.error(err);
      setCallError(
        "حدث خطأ أثناء استدعاء المريض. حاول مرة أخرى."
      );
    } finally {
      setCalling(false);
    }
  };

  return (
    <main
      dir="rtl"
      className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10 bg-slate-50 min-h-screen"
    >
      {/* Page Header */}
      <div className="mb-8">
        <p className="text-primary font-semibold text-sm mb-2">
          مرحباً بعودتك، {doctor?.userId?.fullName || "دكتور"}
        </p>

        <h1 className="text-2xl font-bold text-dark">
          لوحة تحكم الطبيب
        </h1>

        <p className="text-slate-500 text-sm mt-2">
          إليك ملخص نشاطك الطبي ومواعيدك اليوم
        </p>
      </div>

      {loading ? (
        <p className="text-slate-500">
          جاري تحميل البيانات...
        </p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
            {stats.map((stat) => (
              <div
                key={stat.id}
                className="bg-white border border-slate-200 rounded-2xl p-5"
              >
                <p className="text-sm text-slate-500">
                  {stat.title}
                </p>

                <h2
                  className={`text-3xl font-bold mt-2 ${stat.color}`}
                >
                  {stat.value}
                </h2>
              </div>
            ))}
          </div>

          {/* Next Appointment */}
          {nextAppointment ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-5">
              <div>
                <span className="inline-block bg-secondary text-primary text-xs font-bold px-3 py-1 rounded-full mb-3">
                  أقرب حجز قادم
                </span>

                <h2 className="text-xl font-bold">
                  {nextAppointment.patientId?.userId?.fullName || "مريض"}
                </h2>

                <p className="text-sm text-slate-500 mt-2">
                  موعد الحجز:{" "}
                  {new Date(nextAppointment.startAt).toLocaleString(
                    "ar-EG",
                    {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }
                  )}
                </p>

                <p className="text-sm text-slate-500 mt-1">
                  حالة الحجز: تم الحجز
                </p>
              </div>

              {/* Existing Open Consultation Button */}
              <button
                onClick={handleOpenConsultation}
                className="flex items-center justify-center gap-2 bg-primary hover:bg-sky-700 text-white px-6 py-3 rounded-xl transition"
              >
                فتح غرفة الكشف
                <ArrowLeft size={18} />
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <p className="text-slate-500">
                لا توجد مواعيد قادمة حاليًا
              </p>
            </div>
          )}

          {/* Call Next Patient - Always Visible */}
          <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-dark">
                  استدعاء المريض التالي
                </h2>

                <p className="text-sm text-slate-500 mt-2">
                  إرسال إشعار للاستقبال بأن المريض التالي مطلوب للدخول.
                </p>

                {nextAppointment && (
                  <p className="text-sm text-primary mt-2">
                    المريض التالي:{" "}
                    {nextAppointment.patientId?.userId?.fullName || "مريض"}
                  </p>
                )}
              </div>

              <button
                disabled={!nextAppointment || calling}
                onClick={handleCallNextPatient}
                className="flex items-center justify-center gap-2 bg-primary hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl transition"
              >
                {calling
                  ? "جاري الاستدعاء..."
                  : "استدعاء المريض التالي"}

                <ArrowLeft size={18} />
              </button>
            </div>

            {callMessage && (
              <p className="mt-4 text-green-600 font-semibold">
                {callMessage}
              </p>
            )}

            {callError && (
              <p className="mt-4 text-red-500 font-semibold">
                {callError}
              </p>
            )}

            {!nextAppointment && (
              <p className="mt-4 text-amber-600 text-sm">
                لا يوجد مريض متاح للاستدعاء حاليًا.
              </p>
            )}
          </div>
        </>
      )}
    </main>
  );
}
