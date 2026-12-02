import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
    getAppointments,
    getInvoices,
    updateAppointmentStatus,
    payInvoice
} from "../services/salesService"

// الحالة اللي بتظهر لما الدكتور ينادي المريض
const CALLED = "الدكتور طلبه"

const statusClasses = {
    "في الاستقبال": "bg-secondary text-primary",
    "في انتظار الكشف": "bg-amber-50 text-amber-700",
    [CALLED]: "bg-green-600 text-white",
    "داخل العيادة": "bg-primary text-white",
    "تم الكشف": "bg-green-100 text-green-700"
}

const statuses = Object.keys(statusClasses)

// الحالات اللي بتتعدّ "منتظر" جنب اسم الدكتور
const waitingStatuses = ["في الاستقبال", "في انتظار الكشف", CALLED]

// TODO: عدّلي القيم اليمين لو الباك إند بيستخدم أسماء حالات تانية
const statusToApi = {
    "في الاستقبال": "pending",
    "في انتظار الكشف": "confirmed",
    [CALLED]: "called",
    "داخل العيادة": "in_progress",
    "تم الكشف": "completed"
}

const apiToStatus = Object.fromEntries(
    Object.entries(statusToApi).map(([label, value]) => [value, label])
)

const textFields = [
    ["queueNumber", "رقم الطابور"],
    ["patient", "اسم المريض"],
    ["department", "القسم الطبي"],
    ["doctor", "الطبيب"]
]

// كل كام ملي ثانية الصفحة تسأل الباك إند "في جديد؟"
const POLL_INTERVAL = 3000

const toList = (data) => (Array.isArray(data) ? data : (data?.data ?? data?.items ?? []))

const getId = (value) => (typeof value === "object" ? (value?._id ?? value?.id) : value)

const toRows = (appointments, invoices) =>
    toList(appointments).map((appointment, index) => {
        const appointmentId = getId(appointment)

        const invoice = toList(invoices).find(
            (item) =>
                getId(item.appointmentId) === appointmentId ||
                getId(item.appointment) === appointmentId
        )

        return {
            id: appointmentId,
            queueNumber: appointment.queueNumber || `Q-${101 + index}`,
            patient: appointment.patientId?.userId?.fullName || "غير معروف",
            department: appointment.departmentId?.name || appointment.department?.name || "-",
            doctor: appointment.doctorId?.userId?.fullName || "غير محدد",
            status: apiToStatus[appointment.status] || "في الاستقبال",
            price: invoice?.amount || invoice?.total || 0,
            paid: invoice?.status === "paid" || invoice?.paid === true,
            invoiceId: getId(invoice)
        }
    })

// صوت تنبيه قصير
const playBeep = () => {
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext
        const context = new AudioContextClass()
        const oscillator = context.createOscillator()
        const gain = context.createGain()

        oscillator.connect(gain)
        gain.connect(context.destination)
        oscillator.frequency.value = 880
        gain.gain.value = 0.2
        oscillator.start()
        oscillator.stop(context.currentTime + 0.4)
        oscillator.onended = () => context.close()
    } catch {
        // لو المتصفح منع الصوت، نكمّل من غيره
    }
}

export default function SalesDashboard() {
    const navigate = useNavigate()
    const [queue, setQueue] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [selectedDoctor, setSelectedDoctor] = useState("all")
    const [form, setForm] = useState(null)
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")
    const [alerts, setAlerts] = useState([])

    // بنتتبّع مين كان منادى قبل كده، عشان ننبّه على الجديد بس
    const previousCalled = useRef(new Set())
    const initialized = useRef(false)

    const showMessage = (text) => {
        setMessage(text)
        setTimeout(() => setMessage(""), 3000)
    }

    const detectCalls = (rows) => {
        const calledNow = rows.filter((row) => row.status === CALLED)

        if (initialized.current) {
            const fresh = calledNow.filter((row) => !previousCalled.current.has(row.id))

            if (fresh.length > 0) {
                setAlerts((previous) => [
                    ...previous,
                    ...fresh.map((row) => ({
                        id: `${row.id}-${Date.now()}`,
                        text: `${row.doctor} طلب المريض ${row.patient}`
                    }))
                ])
                playBeep()
            }
        }

        previousCalled.current = new Set(calledNow.map((row) => row.id))
    }

    const loadQueue = async (silent = false) => {
        try {
            const [appointments, invoices] = await Promise.all([getAppointments(), getInvoices()])

            const rows = toRows(appointments, invoices)

            detectCalls(rows)
            initialized.current = true
            setQueue(rows)
            setError("")
        } catch (err) {
            // أثناء التحديث التلقائي بنتجاهل الخطأ المؤقت وبنحاول تاني
            if (!silent) {
                setError(err.message || "تعذّر الاتصال بالخادم.")
            }
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadQueue()

        const timer = setInterval(() => loadQueue(true), POLL_INTERVAL)

        return () => clearInterval(timer)
    }, [])

    // أسماء الدكاترة (بدون تكرار) وعدد المنتظرين عند كل واحد
    const doctors = [...new Set(queue.map((item) => item.doctor))]

    const waitingCount = (doctor) =>
        queue.filter((item) => item.doctor === doctor && waitingStatuses.includes(item.status))
            .length

    // لو الدكتور المختار اختفى (مثلًا اتغيّر اسمه)، نرجع لتاب "الكل"
    const activeDoctor = doctors.includes(selectedDoctor) ? selectedDoctor : "all"

    const filteredQueue = queue
        .filter((item) => activeDoctor === "all" || item.doctor === activeDoctor)
        .filter((item) =>
            [item.queueNumber, item.patient, item.department, item.doctor, item.status]
                .join(" ")
                .toLowerCase()
                .includes(search.trim().toLowerCase())
        )

    const openEditForm = (item) => {
        setForm({ ...item, paid: String(item.paid) })
    }

    // "استدعاء" / "إدخال": المريض يدخل العيادة
    const handleCall = async (item) => {
        try {
            await updateAppointmentStatus(item.id, statusToApi["داخل العيادة"])
            await loadQueue(true)
            showMessage(`تم إدخال المريض ${item.patient}`)
        } catch (err) {
            setError(err.message)
        }
    }

    const handleChange = (event) => {
        const { name, value } = event.target

        setForm((previous) => ({
            ...previous,
            [name]: value
        }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        const original = queue.find((item) => item.id === form.id)
        const paid = form.paid === "true"

        try {
            if (form.status !== original.status) {
                await updateAppointmentStatus(form.id, statusToApi[form.status])
            }

            if (paid && !original.paid && form.invoiceId) {
                await payInvoice(form.invoiceId)
            }

            await loadQueue(true)
            setForm(null)
            showMessage("تم حفظ التعديلات")
        } catch (err) {
            setError(err.message)
        }
    }

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-secondary"

    const labelClass = "mb-1.5 block text-sm font-medium text-slate-700"

    const tabClass = (active) =>
        `rounded-full px-4 py-2 text-sm font-semibold transition ${
            active ? "bg-primary text-white" : "bg-secondary text-primary hover:opacity-80"
        }`

    return (
        <main className="min-h-screen bg-secondary px-4 py-10 sm:px-6">
            <div className="mx-auto max-w-6xl">
                {/* Header */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-dark">
                            مكتب الاستقبال وتسجيل الدخول
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            إدارة الطوابير الفورية، تسكين المرضى، ومعالجة الحالات الاستثنائية
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <Link
                            to="/appointment"
                            className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90">
                            تسجيل مريض جديد
                        </Link>

                        <button
                            type="button"
                            onClick={() => navigate("/signup")}
                            className="rounded-xl border border-primary bg-white px-5 py-3 text-sm font-semibold text-primary transition hover:bg-secondary">
                            تسجيل حساب جديد
                        </button>
                    </div>
                </div>

                {/* Doctor call alerts */}
                {alerts.map((alert) => (
                    <div
                        key={alert.id}
                        role="alert"
                        className="mb-4 flex items-center justify-between gap-4 rounded-xl bg-green-600 p-4 text-sm font-semibold text-white shadow-lg">
                        <span>🔔 {alert.text}</span>

                        <button
                            type="button"
                            onClick={() =>
                                setAlerts((previous) =>
                                    previous.filter((item) => item.id !== alert.id)
                                )
                            }
                            className="rounded-lg bg-white/20 px-3 py-1 text-xs hover:bg-white/30">
                            إغلاق
                        </button>
                    </div>
                ))}

                {message && (
                    <div
                        role="status"
                        aria-live="polite"
                        className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                        {message}
                    </div>
                )}

                {error && (
                    <div
                        role="alert"
                        className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* Queue table */}
                <section className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                        <h2 className="text-xl font-bold text-dark">طوابير الانتظار الحالية</h2>

                        <input
                            type="text"
                            placeholder="ابحث بالاسم أو الرقم أو القسم"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            className={`${inputClass} sm:max-w-xs`}
                        />
                    </div>

                    {/* Doctor tabs */}
                    <div className="mb-6 flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setSelectedDoctor("all")}
                            className={tabClass(activeDoctor === "all")}>
                            الكل ({queue.length})
                        </button>

                        {doctors.map((doctor) => (
                            <button
                                key={doctor}
                                type="button"
                                onClick={() => setSelectedDoctor(doctor)}
                                className={tabClass(activeDoctor === doctor)}>
                                {doctor} ({waitingCount(doctor)})
                            </button>
                        ))}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-start text-sm">
                            <thead className="bg-secondary text-primary">
                                <tr>
                                    <th className="p-4 font-semibold">رقم الطابور</th>
                                    <th className="p-4 font-semibold">اسم المريض</th>
                                    <th className="p-4 font-semibold">القسم الطبي</th>
                                    <th className="p-4 font-semibold">الطبيب</th>
                                    <th className="p-4 font-semibold">الحالة</th>
                                    <th className="p-4 font-semibold">سعر الكشف</th>
                                    <th className="p-4 font-semibold">التكلفة</th>
                                    <th className="p-4 font-semibold">الإجراءات</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-200">
                                {filteredQueue.map((item) => (
                                    <tr
                                        key={item.id}
                                        className={`text-slate-700 ${
                                            item.status === CALLED ? "bg-green-50" : ""
                                        }`}>
                                        <td className="p-4 font-mono font-bold text-primary">
                                            {item.queueNumber}
                                        </td>
                                        <td className="p-4 font-medium text-dark">
                                            {item.patient}
                                        </td>
                                        <td className="p-4">{item.department}</td>
                                        <td className="p-4">{item.doctor}</td>
                                        <td className="p-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[item.status]}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="p-4">{item.price} ج.م</td>
                                        <td className="p-4 font-semibold">
                                            {item.paid ? item.price : 0} ج.م
                                        </td>
                                        <td className="p-4">
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleCall(item)}
                                                    className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white">
                                                    {item.status === CALLED ? "إدخال" : "استدعاء"}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(item)}
                                                    className="rounded-lg bg-dark px-3 py-1.5 text-xs font-semibold text-white">
                                                    تعديل
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredQueue.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="p-6 text-center text-slate-500">
                                            {loading ? "جاري التحميل..." : "لا توجد نتائج."}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>

            {/* Edit modal */}
            {form && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <form
                        onSubmit={handleSubmit}
                        className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-xl">
                        <h2 className="text-2xl font-bold text-dark">تعديل البيانات</h2>

                        {textFields.map(([name, label]) => (
                            <div key={name}>
                                <label
                                    htmlFor={name}
                                    className={labelClass}>
                                    {label}
                                </label>
                                <input
                                    id={name}
                                    name={name}
                                    type="text"
                                    value={form[name]}
                                    readOnly
                                    className={`${inputClass} bg-slate-50`}
                                />
                            </div>
                        ))}

                        <div>
                            <label
                                htmlFor="status"
                                className={labelClass}>
                                الحالة
                            </label>
                            <select
                                id="status"
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                                className={inputClass}>
                                {statuses.map((status) => (
                                    <option key={status}>{status}</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="price"
                                    className={labelClass}>
                                    سعر الكشف (ج.م)
                                </label>
                                <input
                                    id="price"
                                    name="price"
                                    type="number"
                                    value={form.price}
                                    readOnly
                                    className={`${inputClass} bg-slate-50`}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="paid"
                                    className={labelClass}>
                                    الدفع
                                </label>
                                <select
                                    id="paid"
                                    name="paid"
                                    value={form.paid}
                                    onChange={handleChange}
                                    className={inputClass}>
                                    <option value="true">تم الدفع</option>
                                    <option value="false">لم يدفع</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="submit"
                                className="flex-1 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90">
                                حفظ
                            </button>

                            <button
                                type="button"
                                onClick={() => setForm(null)}
                                className="flex-1 rounded-xl bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">
                                إلغاء
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </main>
    )
}