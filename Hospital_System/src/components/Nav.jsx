// import { useState } from "react"
// import { Link } from "react-router-dom"
// import { FaHospitalUser, FaBars, FaXmark } from "react-icons/fa6"

// export default function Nav() {
//     const [isOpen, setIsOpen] = useState(false)

//     const navLinks = [
//         { name: "الرئيسية", path: "/" },
//         { name: "حجز موعد", path: "/appointment" },
//         { name: "رحلة المريض الفورية", path: "/PatientJourney" },
//         { name: "لوحة المريض", path: "/patient/dashboard" },
//         { name: "الاستقبال", path: "/sales/dashboard" },
//         { name: "الاقسام", path: "/sections/dashboard" },
//         { name: "الإدارة", path: "/admin/dashboard" }
//     ]

//     return (
//         <nav className="sticky top-0 z-50 bg-white shadow-sm">
//             <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
//                 {/* Logo */}
//                 <Link
//                     to="/"
//                     className="flex shrink-0 items-center gap-2 sm:gap-3">
//                     <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary sm:h-12 sm:w-12">
//                         <FaHospitalUser className="text-xl text-white sm:text-2xl" />
//                     </div>

//                     <div>
//                         <h1 className="text-xl font-bold text-primary sm:text-2xl">CarePath</h1>
//                         <p className="text-[10px] text-gray-400 sm:text-xs">
//                             نظام إدارة المستشفيات الذكي
//                         </p>
//                     </div>
//                 </Link>

//                 {/* Desktop Links */}
//                 <div className="hidden items-center gap-4 text-sm text-gray-600 xl:flex 2xl:gap-6 2xl:text-base">
//                     {navLinks.map((link) => (
//                         <Link
//                             key={link.path}
//                             to={link.path}
//                             className="whitespace-nowrap transition-colors hover:text-primary">
//                             {link.name}
//                         </Link>
//                     ))}
//                 </div>

//                 {/* Desktop Buttons */}
//                 {/* Desktop Buttons */}
//                 <div className="hidden shrink-0 items-center gap-3 xl:flex">
//                     <Link
//                         to="/login"
//                         className="whitespace-nowrap text-gray-600 transition-colors hover:text-primary">
//                         تسجيل الدخول
//                     </Link>

//                     <Link
//                         to="/signup"
//                         className="whitespace-nowrap rounded-xl bg-primary px-4 py-2 text-white transition-colors hover:bg-primary/90">
//                         حساب جديد
//                     </Link>
//                 </div>

//                 {/* Mobile Menu Button */}
//                 <button
//                     onClick={() => setIsOpen(!isOpen)}
//                     className="flex h-10 w-10 items-center justify-center rounded-lg text-2xl text-primary transition-colors hover:bg-sky-50 xl:hidden"
//                     aria-label={isOpen ? "إغلاق القائمة" : "فتح القائمة"}
//                     aria-expanded={isOpen}>
//                     {isOpen ?
//                         <FaXmark />
//                     :   <FaBars />}
//                 </button>
//             </div>

//             {/* Mobile Menu */}
//             {isOpen && (
//                 <div className="border-t border-gray-100 bg-white px-4 py-4 shadow-md xl:hidden">
//                     <div className="flex flex-col gap-1">
//                         {navLinks.map((link) => (
//                             <Link
//                                 key={link.path}
//                                 to={link.path}
//                                 onClick={() => setIsOpen(false)}
//                                 className="rounded-lg px-4 py-3 text-gray-600 transition-colors hover:bg-sky-50 hover:text-primary">
//                                 {link.name}
//                             </Link>
//                         ))}

//                         <div className="mt-2 flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row">
//                             <Link
//                                 to="/login"
//                                 onClick={() => setIsOpen(false)}
//                                 className="rounded-xl border border-primary px-4 py-2 text-center text-primary transition-colors hover:bg-secondary">
//                                 تسجيل الدخول
//                             </Link>

//                             <Link
//                                 to="/signup"
//                                 onClick={() => setIsOpen(false)}
//                                 className="rounded-xl bg-primary px-4 py-2 text-center text-white transition-colors hover:bg-primary/90">
//                                 حساب جديد
//                             </Link>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </nav>
//     )
// }




import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaHospitalUser, FaBars, FaXmark } from "react-icons/fa6";

export default function Nav() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const role = localStorage.getItem("userRole");

  // Home page according to user role
  const homePath =
    role === "doctor" ? "/doctor/doctordashboard" : "/";

  // Navigation links according to role
  const navLinks = [
    { name: "الرئيسية", path: homePath },

    ...(role === "patient"
      ? [
          { name: "حجز موعد", path: "/appointment" },
          { name: "لوحة المريض", path: "/patient/dashboard" },
          { name: "الأقسام", path: "/sections/dashboard" },
        ]
      : []),

    ...(role === "admin"
      ? [{ name: "الإدارة", path: "/admin/dashboard" }]
      : []),

    ...(role === "receptionist"
      ? [{ name: "الاستقبال", path: "/sales/dashboard" }]
      : []),
  ];

  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">

        {/* Logo */}
        <Link
          to={homePath}
          className="flex shrink-0 items-center gap-2 sm:gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary sm:h-12 sm:w-12">
            <FaHospitalUser className="text-xl text-white sm:text-2xl" />
          </div>

          <div>
            <h1 className="text-xl font-bold text-primary sm:text-2xl">
              CarePath
            </h1>
            <p className="text-[10px] text-gray-400 sm:text-xs">
              نظام إدارة المستشفيات الذكي
            </p>
          </div>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-4 text-sm text-gray-600 xl:flex 2xl:gap-6 2xl:text-base">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`whitespace-nowrap transition-colors hover:text-primary ${
                location.pathname === link.path
                  ? "font-bold text-primary"
                  : ""
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Login and Signup */}
        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          <Link
            to="/login"
            className="whitespace-nowrap text-gray-600 transition-colors hover:text-primary"
          >
            تسجيل الدخول
          </Link>

          <Link
            to="/signup"
            className="whitespace-nowrap rounded-xl bg-primary px-4 py-2 text-white transition-colors hover:bg-primary/90"
          >
            حساب جديد
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-2xl text-primary transition-colors hover:bg-sky-50 xl:hidden"
          aria-label={isOpen ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={isOpen}
        >
          {isOpen ? <FaXmark /> : <FaBars />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-4 shadow-md xl:hidden">
          <div className="flex flex-col gap-1">

            {/* Mobile Navigation Links */}
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={closeMenu}
                className={`rounded-lg px-4 py-3 transition-colors hover:bg-sky-50 hover:text-primary ${
                  location.pathname === link.path
                    ? "font-bold text-primary"
                    : "text-gray-600"
                }`}
              >
                {link.name}
              </Link>
            ))}

            {/* Mobile Login and Signup */}
            <div className="mt-2 flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row">
              <Link
                to="/login"
                onClick={closeMenu}
                className="rounded-xl border border-primary px-4 py-2 text-center text-primary transition-colors hover:bg-secondary"
              >
                تسجيل الدخول
              </Link>

              <Link
                to="/signup"
                onClick={closeMenu}
                className="rounded-xl bg-primary px-4 py-2 text-center text-white transition-colors hover:bg-primary/90"
              >
                حساب جديد
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
