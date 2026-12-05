const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000"

async function request(path, { method = "GET", body, signal } = {}) {
    const token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("token") ||
        localStorage.getItem("accessToken")

    const res = await fetch(`${API_BASE_URL}${path}`, {
        method,
        signal,
        headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    })

    if (!res.ok) {
        let message = `حدث خطأ (${res.status})`
        try {
            const errData = await res.json()
            message = errData?.message || errData?.error || message
        } catch {
            // تجاهل لو الرد مش JSON
        }
        const error = new Error(message)
        error.status = res.status
        throw error
    }

    if (res.status === 204) return null
    return res.json()
}

export const hospitalApi = {
    // Shared
    getDepartments: (signal) => request("/departments", { signal }),
    getDepartmentById: (id, signal) => request(`/departments/${id}`, { signal }),

    // Doctors
    getDoctors: (signal) => request("/doctors", { signal }),

    // Receptionist / Admin
    getAdminDashboard: (signal) => request("/admin/dashboard", { signal }),
    getAppointments: (signal) => request("/appointments", { signal }),
    updateAppointmentStatus: (id, status) =>
        request(`/appointments/${id}/status`, {
            method: "PATCH",
            body: { status }
        }),
    getInvoices: (signal) => request("/invoices", { signal }),
    payInvoice: (id) =>
        request(`/invoices/${id}/pay`, {
            method: "PATCH"
        })
}