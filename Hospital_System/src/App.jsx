
// import { BrowserRouter, Routes, Route } from "react-router-dom";
// import Layout from "./Layout";

// import HomePage from "./pages/Home";
// import Login from "./pages/Login";
// import Signup from "./pages/Signup";
// import SalesLogin from "./pages/SalesLogin";

// import SalesDashboard from "./pages/SalesDashboard";
// import AdminDashboard from "./pages/AdminDashboard";
// import RequireRole from "./components/RequireRole";

// import Sections from "./pages/Sections";
// import Bones from "./pages/Bones";
// import Cardiology from "./pages/Cardiology";
// import BookingWizard from "./pages/BookingWizard";

// // import PatientQueue from "./pages/DoctorPage/PatientQueue";
// import DoctorDashboard from "./pages/DoctorPage/DoctorDashboard";
// import ConsultationRoom from "./pages/DoctorPage/ConsultationRoom";
// import DoctorLayout from "./layouts/DoctorLayout";
// import MedicalRecords from "./pages/DoctorPage/MedicalRecords";
// import PatientMedicalHistory from "./pages/DoctorPage/PatientMedicalHistory";

// import PatientDashboard from "./pages/PatientPage/PatientDashboard";

// function App() {
//     return (
//         <BrowserRouter>
//             <Routes>
//                 <Route path="/" element={<Layout />}>
//                     <Route index element={<HomePage />} />

//                     <Route path="signup" element={<Signup />} />
//                     <Route path="login" element={<Login />} />

//                     {/* Doctor Routes */}
//                     <Route path="doctor" element={<DoctorLayout />}>
//                         <Route
//                             path="doctordashboard"
//                             element={<DoctorDashboard />}
//                         />
//                         {/* <Route path="queue" element={<PatientQueue />} /> */}
//                         <Route
//                             path="consultation"
//                             element={<ConsultationRoom />}
//                         />
//                         <Route path="records" element={<MedicalRecords />} />
//                         <Route
//                             path="records/:patientId"
//                             element={<PatientMedicalHistory />}
//                         />
//                     </Route>

//                     {/* Patient Dashboard */}
//                     <Route
//                         path="patient/dashboard"
//                         element={<PatientDashboard />}
//                     />

//                     {/* Sections Routes */}
//                     <Route path="sections/dashboard" element={<Sections />} />
//                     <Route path="sections/bones" element={<Bones />} />
//                     <Route path="sections/cardiology" element={<Cardiology />} />

//                     {/* Appointment Route */}
//                     <Route path="appointment" element={<BookingWizard />} />

//                     {/* Reception Routes */}
//                     <Route
//                         path="sales/dashboard"
//                         element={
//                             <RequireRole role="receptionist">
//                                 <SalesDashboard />
//                             </RequireRole>
//                         }
//                     />
//                     <Route path="sales/login" element={<SalesLogin />} />

//                     {/* Admin Route */}
//                     <Route
//                         path="admin/dashboard"
//                         element={<AdminDashboard />}
//                     />
//                 </Route>
//             </Routes>
//         </BrowserRouter>
//     );
// }

// export default App;



import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./Layout";

import HomePage from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import SalesLogin from "./pages/SalesLogin";

import SalesDashboard from "./pages/SalesDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import RequireRole from "./components/RequireRole";

import Sections from "./pages/Sections";
import Bones from "./pages/Bones";
import Cardiology from "./pages/Cardiology";
import BookingWizard from "./pages/BookingWizard";

import DoctorDashboard from "./pages/DoctorPage/DoctorDashboard";
import ConsultationRoom from "./pages/DoctorPage/ConsultationRoom";
import DoctorLayout from "./layouts/DoctorLayout";
import MedicalRecords from "./pages/DoctorPage/MedicalRecords";
import PatientMedicalHistory from "./pages/DoctorPage/PatientMedicalHistory";

import PatientDashboard from "./pages/PatientPage/PatientDashboard";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Layout />}>
                    <Route index element={<HomePage />} />

                    <Route path="signup" element={<Signup />} />
                    <Route path="login" element={<Login />} />

                    {/* Doctor Routes */}
                    <Route
                        path="doctor"
                        element={
                            <RequireRole role="doctor">
                                <DoctorLayout />
                            </RequireRole>
                        }
                    >
                        <Route
                            path="doctordashboard"
                            element={<DoctorDashboard />}
                        />
                        <Route
                            path="consultation"
                            element={<ConsultationRoom />}
                        />
                        <Route path="records" element={<MedicalRecords />} />
                        <Route
                            path="records/:patientId"
                            element={<PatientMedicalHistory />}
                        />
                    </Route>

                    {/* Patient Dashboard */}
                    <Route
                        path="patient/dashboard"
                        element={
                            <RequireRole role="patient">
                                <PatientDashboard />
                            </RequireRole>
                        }
                    />

                    {/* Sections Routes */}
                    <Route path="sections/dashboard" element={<Sections />} />
                    <Route path="sections/bones" element={<Bones />} />
                    <Route path="sections/cardiology" element={<Cardiology />} />

                    {/* Appointment Route */}
                    <Route path="appointment" element={<BookingWizard />} />

                    {/* Reception Routes */}
                    <Route
                        path="sales/dashboard"
                        element={
                            <RequireRole role="receptionist">
                                <SalesDashboard />
                            </RequireRole>
                        }
                    />
                    <Route path="sales/login" element={<SalesLogin />} />

                    {/* Admin Route */}
                    <Route
                        path="admin/dashboard"
                        element={
                            <RequireRole role="admin">
                                <AdminDashboard />
                            </RequireRole>
                        }
                    />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
