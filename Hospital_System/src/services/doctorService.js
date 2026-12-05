

// import { apiRequest } from "./api";

// export async function getDoctorDashboardData() {
//   const [doctorResponse, appointmentsResponse] = await Promise.all([
//     apiRequest("/doctors/profile"),
//     apiRequest("/appointments/doctor"),
//   ]);

//   return {
//     doctor: doctorResponse.data,
//     stats: [],
//     patients: appointmentsResponse.data ?? [],
//   };
// }


import { apiRequest } from "./api";

export async function getDoctorDashboardData() {
  console.log("getDoctorDashboardData started");
  const [doctorResponse, appointmentsResponse] = await Promise.all([
    apiRequest("/doctors/profile"),
    apiRequest("/appointments/doctor"),
  ]);

  const appointments = appointmentsResponse.data ?? [];

  // Calculate appointment statistics
  const bookedAppointments = appointments.filter(
    (appointment) => appointment.status === "booked"
  );

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === "completed"
  );

  const inProgressAppointments = appointments.filter(
  (appointment) => appointment.status === "in_progress"
);

  const upcomingAppointments = bookedAppointments.filter(
    (appointment) => new Date(appointment.startAt) > new Date()
  );

  const stats = [
    {
      id: 1,
      title: "إجمالي المواعيد",
      value: appointments.length,
      color: "text-primary",
    },
    {
      id: 2,
      title: "الحجوزات",
      value: bookedAppointments.length,
      color: "text-amber-500",
    },
    {
      id: 3,
      title: "تم الكشف",
      value: completedAppointments.length,
      color: "text-green-500",
    },
    {
      id: 4,
      title: "المواعيد القادمة",
      value: upcomingAppointments.length,
      color: "text-violet-500",
    },

   

  ];

  // return {
  //   doctor: doctorResponse.data,
  //   stats,
  //   patients: appointments,
  // };
  console.log("Doctor profile response:", doctorResponse);

return {
  doctor: doctorResponse.data,
  stats,
  patients: appointments,
};
}
