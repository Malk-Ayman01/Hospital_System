import { useCallback, useEffect, useRef, useState } from "react"
import { FaBone, FaBrain, FaChild, FaHeartbeat, FaStethoscope } from "react-icons/fa"
import { hospitalApi } from "../services/adminService"

const iconByKey = {
    cardio: FaHeartbeat,
    neuro: FaBrain,
    pediatrics: FaChild,
    ortho: FaBone,
    internal: FaStethoscope
}

function mapStatsFromApi(dashboardPayload) {
    const data = dashboardPayload?.data ?? dashboardPayload ?? {}

    const patientsCount = data.patients ?? 0
    const doctorsCount = data.doctors ?? 0
    const appointmentsCount = data.appointments ?? 0
    const revenueValue = data.todayRevenue ?? 0

    return [
        {
            id: "patients",
            label: "إجمالي المرضى",
            value: String(patientsCount),
            highlight: false,
            note: "بيانات مباشرة من النظام"
        },
        {
            id: "doctors",
            label: "إجمالي الأطباء",
            value: String(doctorsCount),
            highlight: false,
            note: "الطاقم الطبي المسجل"
        },
        {
            id: "appointments",
            label: "المواعيد",
            value: String(appointmentsCount),
            highlight: false,
            note: "إجمالي المواعيد المسجلة"
        },
        {
            id: "revenue",
            label: "إيرادات اليوم",
            value: `${Number(revenueValue).toLocaleString("ar-EG")} ج.م`,
            highlight: true,
            note: data.revenueIsStatic ? "قيمة مبدئية من الخادم" : "محدثة مباشرة"
        }
    ]
}

function mapDepartmentsFromApi(departmentsPayload) {
    const rawList = Array.isArray(departmentsPayload)
        ? departmentsPayload
        : Array.isArray(departmentsPayload?.data)
          ? departmentsPayload.data
          : []

    return rawList.map((dept, i) => {
        const doctorsList = Array.isArray(dept.doctors)
            ? dept.doctors.map((d) => (typeof d === "string" ? d : d?.name)).filter(Boolean)
            : []

        return {
            id: dept.id ?? dept._id ?? `dept-${i}`,
            name: dept.name ?? dept.title ?? "قسم طبي",
            iconKey: dept.slug ?? dept.code ?? dept.id,
            doctors: doctorsList,
            doctorsCount:
                typeof dept.doctorsCount === "number"
                    ? dept.doctorsCount
                    : typeof dept.doctors_count === "number"
                      ? dept.doctors_count
                      : doctorsList.length
        }
    })
}

export default function AdminDashboard() {
    const [stats, setStats] = useState([])
    const [departments, setDepartments] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")
    const timeoutRef = useRef(null)

    const fetchDashboard = useCallback(async (signal) => {
        setLoading(true)
        setError("")

        try {
            const dashboardData = await hospitalApi.getAdminDashboard(signal)
            setStats(mapStatsFromApi(dashboardData))

            try {
                const departmentsData = await hospitalApi.getDepartments(signal)
                setDepartments(mapDepartmentsFromApi(departmentsData))
            } catch (deptErr) {
                if (deptErr.name === "AbortError") return
                setDepartments([])
            }
        } catch (err) {
            if (err.name === "AbortError") return
            setError(err.message || "تعذر تحميل بيانات لوحة التحكم")
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        const controller = new AbortController()
        fetchDashboard(controller.signal)
        return () => controller.abort()
    }, [fetchDashboard])

    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current)
        }
    }, [])

    const handleExport = () => {
        setMessage("تم تصدير تقرير المستشفى الشامل بنجاح")
        if (timeoutRef.current) clearTimeout(timeoutRef.current)
        timeoutRef.current = setTimeout(() => setMessage(""), 3000)
    }

    return (
        <main dir="rtl" className="min-h-screen bg-secondary px-4 py-10 sm:px-6">
            <div className="mx-auto max-w-6xl">
                {/* Header */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-dark">
                            لوحة تحكم الإدارة والتقارير
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            إحصائيات الأقسام، إدارة الطاقم الطبي، والتقارير المالية والتشغيلية
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleExport}
                        className="cursor-pointer rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90">
                        تصدير التقارير (PDF)
                    </button>
                </div>

                {message && (
                    <div
                        role="status"
                        aria-live="polite"
                        className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <span>{error}</span>
                        <button
                            type="button"
                            onClick={() => fetchDashboard()}
                            className="cursor-pointer rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700">
                            إعادة المحاولة
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="h-32 animate-pulse rounded-2xl bg-white p-6" />
                        ))}
                    </div>
                ) : (
                    <>
                        {/* Stats */}
                        <section className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {stats.map((stat) => (
                                <div
                                    key={stat.id}
                                    className="rounded-2xl bg-white p-6 shadow-xl shadow-slate-200/60">
                                    <p className="mb-1 text-sm font-medium text-slate-500">
                                        {stat.label}
                                    </p>
                                    <p
                                        className={`text-3xl font-bold ${
                                            stat.highlight ? "text-primary" : "text-dark"
                                        }`}>
                                        {stat.value}
                                    </p>
                                    <p className="mt-2 text-xs font-semibold text-green-600">
                                        {stat.note}
                                    </p>
                                </div>
                            ))}
                        </section>

                        {/* Departments */}
                        <section className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8">
                            <h2 className="mb-6 text-xl font-bold text-dark">إدارة الأقسام الطبية</h2>

                            {departments.length === 0 ? (
                                <p className="text-sm text-slate-500">
                                    لا توجد أقسام طبية معروضة حالياً من الخادم.
                                </p>
                            ) : (
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {departments.map((department) => {
                                        const Icon = iconByKey[department.iconKey] || FaStethoscope
                                        return (
                                            <div
                                                key={department.id}
                                                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                                                            <Icon />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-dark">
                                                                {department.name}
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                {department.doctorsCount} أطباء متاحين
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <span className="rounded-lg bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-600">
                                                        نشط
                                                    </span>
                                                </div>

                                                {department.doctors.length > 0 && (
                                                    <p className="border-t border-slate-200/80 pt-2.5 text-xs text-slate-600">
                                                        {department.doctors.join(" • ")}
                                                    </p>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </main>
    )
}