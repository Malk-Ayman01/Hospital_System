import { useEffect, useState } from "react"

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "")

const FALLBACK_DEPARTMENTS = [
    {
        id: "cardio",
        name: "أمراض القلب والشرايين",
        icon: "fa-heart-pulse",
        doctors: [
            { id: "doc-1", name: "د. أحمد الشريف" },
            { id: "doc-2", name: "د. فاطمة الزهراء" }
        ]
    },
    {
        id: "neuro",
        name: "جراحة المخ والأعصاب",
        icon: "fa-brain",
        doctors: [
            { id: "doc-3", name: "د. محمود حسن" },
            { id: "doc-4", name: "د. رانيا محمود" }
        ]
    },
    {
        id: "pediatrics",
        name: "طب الأطفال حديثي الولادة",
        icon: "fa-child",
        doctors: [
            { id: "doc-5", name: "د. سارة خالد" },
            { id: "doc-6", name: "د. كريم عبد الله" }
        ]
    },
    {
        id: "ortho",
        name: "العظام والمفاصل",
        icon: "fa-bone",
        doctors: [
            { id: "doc-7", name: "د. طارق العوضي" },
            { id: "doc-8", name: "د. ياسمين سامح" }
        ]
    },
    {
        id: "internal",
        name: "الباطنة العامة",
        icon: "fa-stethoscope",
        doctors: [
            { id: "doc-9", name: "د. هشام مهران" },
            { id: "doc-10", name: "د. نادية عبد العزيز" }
        ]
    }
]

const FALLBACK_TIMES = ["09:00 ص", "10:30 ص", "12:00 م", "02:00 م", "04:30 م", "06:00 م"]
const VISIT_TYPES = ["استشارة أولية", "متابعة دورية", "استشارة طارئة / عاجلة"]
const PAYMENT_METHODS = ["الدفع الإلكتروني (بطاقة بنكية)", "الدفع عند الاستقبال بالمستشفى"]

const STEPS = [
    { num: 1, title: "اسم المريض" },
    { num: 2, title: "القسم الطبي" },
    { num: 3, title: "الطبيب المعالج" },
    { num: 4, title: "التاريخ والوقت" },
    { num: 5, title: "نوع الزيارة" },
    { num: 6, title: "الأعراض والشكوى" },
    { num: 7, title: "مراجعة الحجز" },
    { num: 8, title: "الدفع والتأكيد" }
]

const DEPT_ICONS = [
    "fa-heart-pulse",
    "fa-brain",
    "fa-child",
    "fa-bone",
    "fa-stethoscope",
    "fa-hospital"
]

function getAuthHeaders() {
    const headers = {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true"
    }
    const token =
        localStorage.getItem("token") ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("carepath_token")
    if (token) {
        headers.Authorization = `Bearer ${token}`
    }
    return headers
}

function extractList(payload, keys = []) {
    if (Array.isArray(payload)) return payload
    for (const key of keys) {
        if (Array.isArray(payload?.[key])) return payload[key]
    }
    if (Array.isArray(payload?.data)) return payload.data
    for (const key of keys) {
        if (Array.isArray(payload?.data?.[key])) return payload.data[key]
    }
    return []
}

function getEntityId(item, fallback = "") {
    return item?._id || item?.id || item?.doctorId || item?.departmentId || fallback
}

function getEntityName(item, fallback = "") {
    return (
        item?.name ||
        item?.title ||
        item?.fullName ||
        item?.doctorName ||
        item?.departmentName ||
        fallback
    )
}

function normalizeDepartmentsAndDoctors(rawDepartments, rawDoctors) {
    const deptList = extractList(rawDepartments, ["departments"])
    const docList = extractList(rawDoctors, ["doctors"])

    if (!deptList.length && !docList.length) {
        return FALLBACK_DEPARTMENTS
    }

    const mappedDocs = docList.map((doc, idx) => {
        const deptField = doc?.department || doc?.departmentId || doc?.dept
        const deptId =
            typeof deptField === "object" && deptField !== null ?
                getEntityId(deptField, "")
            :   deptField || ""
        const deptName =
            typeof deptField === "object" && deptField !== null ?
                getEntityName(deptField, "")
            :   doc?.departmentName || ""

        return {
            id: getEntityId(doc, `doc-${idx + 1}`),
            name: getEntityName(doc, `طبيب ${idx + 1}`),
            deptId,
            deptName
        }
    })

    if (!deptList.length && mappedDocs.length) {
        return [
            {
                id: "all-depts",
                name: "العيادات الخارجية",
                icon: "fa-stethoscope",
                doctors: mappedDocs
            }
        ]
    }

    return deptList.map((dept, idx) => {
        const deptId = getEntityId(dept, `dept-${idx + 1}`)
        const deptName = getEntityName(dept, `قسم ${idx + 1}`)

        const matchingDocs = mappedDocs.filter(
            (d) =>
                (d.deptId && String(d.deptId) === String(deptId)) ||
                (d.deptName && d.deptName.trim() === deptName.trim())
        )

        return {
            id: deptId,
            name: deptName,
            icon: dept?.icon || DEPT_ICONS[idx % DEPT_ICONS.length],
            doctors:
                matchingDocs.length > 0 ?
                    matchingDocs
                :   [{ id: `default-${deptId}`, name: `د. استشاري ${deptName}` }]
        }
    })
}

function extractAvailableSlots(payload) {
    const rawSlots =
        payload?.availableSlots ||
        payload?.slots ||
        payload?.times ||
        payload?.availableTimes ||
        payload?.data?.availableSlots ||
        payload?.data?.slots ||
        payload?.data?.times ||
        (Array.isArray(payload) ? payload : []) ||
        (Array.isArray(payload?.data) ? payload.data : [])

    const formatted = rawSlots
        .map((slot) => {
            if (typeof slot === "string") return slot
            if (typeof slot === "object" && slot !== null) {
                if (slot.isBooked || slot.booked || slot.available === false) return null
                return slot.time || slot.slot || slot.startTime || slot.label || ""
            }
            return ""
        })
        .filter(Boolean)

    return formatted.length > 0 ? formatted : FALLBACK_TIMES
}

export default function BookingWizard({ onConfirm }) {
    const [step, setStep] = useState(1)
    const [touched, setTouched] = useState(false)
    const [toastMessage, setToastMessage] = useState(null)

    const [departments, setDepartments] = useState(FALLBACK_DEPARTMENTS)
    const [loadingCatalog, setLoadingCatalog] = useState(false)
    const [availableTimes, setAvailableTimes] = useState(FALLBACK_TIMES)
    const [loadingSlots, setLoadingSlots] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    const [bookingData, setBookingData] = useState({
        patientName: "",
        departmentId: FALLBACK_DEPARTMENTS[0].id,
        department: FALLBACK_DEPARTMENTS[0].name,
        doctorId: FALLBACK_DEPARTMENTS[0].doctors[0].id,
        doctor: FALLBACK_DEPARTMENTS[0].doctors[0].name,
        date: "2026-12-05",
        time: FALLBACK_TIMES[1],
        visitType: "استشارة أولية",
        symptoms: "",
        paymentMethod: "الدفع الإلكتروني (بطاقة بنكية)"
    })

    const showNotification = (msg) => {
        setToastMessage(msg)
        setTimeout(() => setToastMessage(null), 4000)
    }

    useEffect(() => {
        let active = true

        async function loadDepartmentsAndDoctors() {
            setLoadingCatalog(true)
            try {
                const [deptRes, docRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/departments`, { headers: getAuthHeaders() }),
                    fetch(`${API_BASE_URL}/doctors`, { headers: getAuthHeaders() })
                ])

                const deptData = deptRes.ok ? await deptRes.json() : []
                const docData = docRes.ok ? await docRes.json() : []

                if (!active) return

                const normalized = normalizeDepartmentsAndDoctors(deptData, docData)
                setDepartments(normalized)

                const firstDept = normalized[0]
                const firstDoc = firstDept?.doctors?.[0]
                if (firstDept && firstDoc) {
                    setBookingData((prev) => ({
                        ...prev,
                        departmentId: firstDept.id,
                        department: firstDept.name,
                        doctorId: firstDoc.id,
                        doctor: firstDoc.name
                    }))
                }
            } catch (err) {
                console.error("Error loading departments/doctors:", err)
            } finally {
                if (active) setLoadingCatalog(false)
            }
        }

        loadDepartmentsAndDoctors()
        return () => {
            active = false
        }
    }, [])

    useEffect(() => {
        let active = true

        async function loadAvailableTimes() {
            if (!bookingData.doctorId || !bookingData.date) return
            setLoadingSlots(true)
            try {
                const url = `${API_BASE_URL}/schedules/doctors/${encodeURIComponent(
                    bookingData.doctorId
                )}/available?date=${encodeURIComponent(bookingData.date)}`

                const res = await fetch(url, { headers: getAuthHeaders() })
                if (!res.ok) {
                    if (active) setAvailableTimes(FALLBACK_TIMES)
                    return
                }

                const data = await res.json()
                if (!active) return

                const slots = extractAvailableSlots(data)
                setAvailableTimes(slots)
                setBookingData((prev) => ({
                    ...prev,
                    time: slots.includes(prev.time) ? prev.time : slots[0]
                }))
            } catch (err) {
                console.error("Error loading available slots:", err)
                if (active) setAvailableTimes(FALLBACK_TIMES)
            } finally {
                if (active) setLoadingSlots(false)
            }
        }

        loadAvailableTimes()
        return () => {
            active = false
        }
    }, [bookingData.doctorId, bookingData.date])

    const selectedDeptObj =
        departments.find(
            (d) =>
                String(d.id) === String(bookingData.departmentId) || d.name === bookingData.department
        ) || departments[0]

    const nameOk = bookingData.patientName.trim().length > 0

    const handleNext = () => {
        if (step === 1 && !nameOk) {
            setTouched(true)
            return
        }
        setStep((prev) => Math.min(prev + 1, 8))
    }

    const handlePrev = () => {
        setStep((prev) => Math.max(prev - 1, 1))
    }

    const handleConfirmBooking = async () => {
        if (submitting) return
        setSubmitting(true)

        let queueId = `Q-${Math.floor(101 + Math.random() * 90)}`

        try {
            const payload = {
                patientName: bookingData.patientName.trim(),
                departmentId: bookingData.departmentId,
                department: bookingData.department,
                doctorId: bookingData.doctorId,
                doctor: bookingData.doctor,
                date: bookingData.date,
                time: bookingData.time,
                visitType: bookingData.visitType,
                symptoms: bookingData.symptoms.trim(),
                paymentMethod: bookingData.paymentMethod
            }

            const res = await fetch(`${API_BASE_URL}/appointments`, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            })

            if (res.ok) {
                const created = await res.json().catch(() => ({}))
                const serverId =
                    created?.data?.queueNumber ||
                    created?.queueNumber ||
                    created?.data?._id ||
                    created?._id ||
                    created?.data?.id ||
                    created?.id
                if (serverId) {
                    queueId = String(serverId)
                }
                showNotification(`تم تأكيد الحجز وحفظه في النظام بنجاح (${queueId})`)
            } else {
                showNotification(`تم تسجيل الحجز محلياً (${queueId}) - تحقق من حالة السيرفر`)
            }
        } catch (err) {
            console.error("Error submitting appointment:", err)
            showNotification(`تم تسجيل الحجز محلياً (${queueId}) - تعذر الوصول للـ API`)
        } finally {
            setSubmitting(false)
        }

        const existing = JSON.parse(localStorage.getItem("carepath_queue") || "[]")
        const newEntry = {
            id: queueId,
            patient: bookingData.patientName,
            dept: bookingData.department,
            doctor: bookingData.doctor,
            date: bookingData.date,
            status: "في الاستقبال / تسجيل الدخول",
            time: bookingData.time
        }
        localStorage.setItem("carepath_queue", JSON.stringify([...existing, newEntry]))

        if (onConfirm) {
            onConfirm({ ...bookingData, queueId })
        }

        const resetDept = departments[0]
        const resetDoc = resetDept?.doctors?.[0]
        setBookingData({
            patientName: "",
            departmentId: resetDept?.id || "",
            department: resetDept?.name || "",
            doctorId: resetDoc?.id || "",
            doctor: resetDoc?.name || "",
            date: "2026-12-05",
            time: availableTimes[0] || FALLBACK_TIMES[0],
            visitType: "استشارة أولية",
            symptoms: "",
            paymentMethod: "الدفع الإلكتروني (بطاقة بنكية)"
        })
        setStep(1)
        setTouched(false)
    }

    return (
        <div
            className="max-w-4xl mx-auto px-4 py-12 flex-grow flex flex-col justify-center font-['Cairo']"
            dir="rtl">
            <div className="mb-8">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
                    حجز موعد طبي جديد
                </h2>
                <p className="text-slate-500 text-sm">
                    أتمم الخطوات الثماني التالية لحجز موعدك بكل سهولة
                </p>

                <div className="flex items-center justify-between mt-6 relative">
                    <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-200 dark:bg-slate-800 -z-0"></div>
                    {STEPS.map((s) => (
                        <div
                            key={s.num}
                            className="relative z-10 flex flex-col items-center">
                            <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                                    step >= s.num ?
                                        "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                                    :   "bg-slate-200 dark:bg-slate-800 text-slate-500"
                                }`}>
                                {s.num}
                            </div>
                            <span className="text-[11px] font-semibold mt-2 text-slate-600 dark:text-slate-400 hidden sm:block">
                                {s.title}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 mb-8">
                {step === 1 && (
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center">
                            <i className="fa-solid fa-user text-indigo-600 ml-2"></i> اسم المريض
                        </h3>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                الاسم بالكامل
                            </label>
                            <input
                                type="text"
                                value={bookingData.patientName}
                                autoFocus
                                placeholder="اكتب اسم المريض..."
                                onChange={(e) =>
                                    setBookingData({ ...bookingData, patientName: e.target.value })
                                }
                                onKeyDown={(e) => e.key === "Enter" && handleNext()}
                                className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                    touched && !nameOk ? "border-rose-500" : (
                                        "border-slate-200 dark:border-slate-700"
                                    )
                                }`}
                            />
                            {touched && !nameOk && (
                                <p className="text-xs text-rose-600 mt-2">
                                    من فضلك اكتب اسم المريض للمتابعة
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center">
                            <i className="fa-solid fa-hospital text-indigo-600 ml-2"></i> اختر القسم
                            الطبي المطلوب
                            {loadingCatalog && (
                                <span className="text-xs font-normal text-indigo-600 mr-3">
                                    جاري تحميل الأقسام...
                                </span>
                            )}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {departments.map((d) => {
                                const firstDoc = d.doctors?.[0]
                                const isSelected =
                                    String(bookingData.departmentId) === String(d.id) ||
                                    bookingData.department === d.name

                                return (
                                    <div
                                        key={d.id}
                                        onClick={() =>
                                            setBookingData({
                                                ...bookingData,
                                                departmentId: d.id,
                                                department: d.name,
                                                doctorId: firstDoc?.id || "",
                                                doctor: firstDoc?.name || ""
                                            })
                                        }
                                        className={`p-6 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                                            isSelected ?
                                                "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30"
                                            :   "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                                        }`}>
                                        <div>
                                            <div className="font-bold text-slate-900 dark:text-white">
                                                {d.name}
                                            </div>
                                            <div className="text-xs text-slate-500 mt-1">
                                                يضم {d.doctors?.length || 0} أطباء
                                            </div>
                                        </div>
                                        <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-xl shrink-0">
                                            <i className={`fa-solid ${d.icon || "fa-stethoscope"}`}></i>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center">
                            <i className="fa-solid fa-user-doctor text-indigo-600 ml-2"></i> اختر
                            الطبيب المعالج ({selectedDeptObj?.name})
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {(selectedDeptObj?.doctors || []).map((doc) => {
                                const isSelected =
                                    String(bookingData.doctorId) === String(doc.id) ||
                                    bookingData.doctor === doc.name

                                return (
                                    <div
                                        key={doc.id}
                                        onClick={() =>
                                            setBookingData({
                                                ...bookingData,
                                                doctorId: doc.id,
                                                doctor: doc.name
                                            })
                                        }
                                        className={`p-6 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                                            isSelected ?
                                                "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30"
                                            :   "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                                        }`}>
                                        <div>
                                            <div className="font-bold text-lg text-slate-900 dark:text-white">
                                                {doc.name}
                                            </div>
                                            <div className="text-xs text-emerald-600 font-medium mt-1">
                                                <i className="fa-solid fa-circle-check ml-1"></i> متاح
                                                للحجز
                                            </div>
                                        </div>
                                        <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-2xl shrink-0">
                                            <i className="fa-solid fa-stethoscope"></i>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center">
                            <i className="fa-solid fa-calendar text-indigo-600 ml-2"></i> حدد تاريخ
                            ووقت الموعد
                            {loadingSlots && (
                                <span className="text-xs font-normal text-indigo-600 mr-3">
                                    جاري جلب المواعيد المتاحة...
                                </span>
                            )}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    تاريخ الزيارة
                                </label>
                                <input
                                    type="date"
                                    value={bookingData.date}
                                    onChange={(e) =>
                                        setBookingData({ ...bookingData, date: e.target.value })
                                    }
                                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    الوقت المتاح
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {availableTimes.map((t) => (
                                        <button
                                            key={t}
                                            type="button"
                                            onClick={() =>
                                                setBookingData({ ...bookingData, time: t })
                                            }
                                            className={`py-3 rounded-xl border text-sm font-semibold transition ${
                                                bookingData.time === t ?
                                                    "bg-indigo-600 text-white border-indigo-600"
                                                :   "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                                            }`}>
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {step === 5 && (
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center">
                            <i className="fa-solid fa-clipboard-question text-indigo-600 ml-2"></i>{" "}
                            نوع الزيارة الطبية
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {VISIT_TYPES.map((type) => (
                                <div
                                    key={type}
                                    onClick={() =>
                                        setBookingData({ ...bookingData, visitType: type })
                                    }
                                    className={`p-6 rounded-2xl border-2 cursor-pointer text-center transition ${
                                        bookingData.visitType === type ?
                                            "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30"
                                        :   "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                                    }`}>
                                    <div className="font-bold text-slate-900 dark:text-white mb-2">
                                        {type}
                                    </div>
                                    <div className="text-xs text-slate-500">
                                        فحص شامل وتوجيه دقيق للحالة
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {step === 6 && (
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center">
                            <i className="fa-solid fa-notes-medical text-indigo-600 ml-2"></i>{" "}
                            الأعراض والشكوى الرئيسية
                        </h3>
                        <textarea
                            rows="4"
                            placeholder="اكتب باختصار الأعراض التي تشعر بها أو سبب الزيارة..."
                            value={bookingData.symptoms}
                            onChange={(e) =>
                                setBookingData({ ...bookingData, symptoms: e.target.value })
                            }
                            className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                )}

                {step === 7 && (
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center">
                            <i className="fa-solid fa-file-invoice text-indigo-600 ml-2"></i> مراجعة
                            تفاصيل الموعد
                        </h3>
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                            <div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                                <span className="text-slate-500">اسم المريض:</span>
                                <span className="font-bold text-slate-900 dark:text-white">
                                    {bookingData.patientName}
                                </span>
                            </div>
                            <div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                                <span className="text-slate-500">القسم الطبي:</span>
                                <span className="font-bold text-slate-900 dark:text-white">
                                    {bookingData.department}
                                </span>
                            </div>
                            <div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                                <span className="text-slate-500">الطبيب المعالج:</span>
                                <span className="font-bold text-slate-900 dark:text-white">
                                    {bookingData.doctor}
                                </span>
                            </div>
                            <div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                                <span className="text-slate-500">التاريخ والوقت:</span>
                                <span className="font-bold text-slate-900 dark:text-white">
                                    {bookingData.date} | {bookingData.time}
                                </span>
                            </div>
                            <div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                                <span className="text-slate-500">نوع الزيارة:</span>
                                <span className="font-bold text-slate-900 dark:text-white">
                                    {bookingData.visitType}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">الأعراض:</span>
                                <span className="font-bold text-slate-900 dark:text-white">
                                    {bookingData.symptoms || "غير محددة"}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {step === 8 && (
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center">
                            <i className="fa-solid fa-credit-card text-indigo-600 ml-2"></i> طريقة
                            الدفع والتأكيد النهائي
                        </h3>
                        <div className="space-y-4">
                            {PAYMENT_METHODS.map((m) => (
                                <div
                                    key={m}
                                    onClick={() =>
                                        setBookingData({ ...bookingData, paymentMethod: m })
                                    }
                                    className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center justify-between transition ${
                                        bookingData.paymentMethod === m ?
                                            "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30"
                                        :   "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                                    }`}>
                                    <span className="font-bold text-slate-900 dark:text-white">
                                        {m}
                                    </span>
                                    <i
                                        className={`fa-solid fa-circle-check text-xl ${
                                            bookingData.paymentMethod === m ?
                                                "text-indigo-600"
                                            :   "text-slate-300"
                                        }`}></i>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="flex justify-between">
                {step > 1 ?
                    <button
                        type="button"
                        onClick={handlePrev}
                        className="px-6 py-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl transition">
                        <i className="fa-solid fa-arrow-right ml-2"></i> السابق
                    </button>
                :   <div></div>}

                {step < 8 ?
                    <button
                        type="button"
                        onClick={handleNext}
                        className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition">
                        التالي <i className="fa-solid fa-arrow-left mr-2"></i>
                    </button>
                :   <button
                        type="button"
                        disabled={submitting}
                        onClick={handleConfirmBooking}
                        className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/30 transition">
                        {submitting ? "جاري التأكيد..." : "تأكيد ودفع الحجز"}{" "}
                        <i className="fa-solid fa-check mr-2"></i>
                    </button>
                }
            </div>

            {toastMessage && (
                <div className="fixed bottom-5 left-5 z-50 flex items-center px-4 py-3 rounded-xl shadow-lg bg-emerald-600 text-white transition-all">
                    <i className="fa-solid fa-circle-check ml-3 text-lg"></i>
                    <span className="font-medium text-sm">{toastMessage}</span>
                </div>
            )}
        </div>
    )
}