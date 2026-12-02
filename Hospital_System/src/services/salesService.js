const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "")

const getToken = () => localStorage.getItem("access_token")

async function request(path, options = {}) {
    const response = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
            Authorization: `Bearer ${getToken()}`,
            ...options.headers
        }
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
        throw new Error(data?.message || "حدث خطأ، حاول مرة أخرى")
    }

    return data
}

export const getAppointments = () => request("/appointments")

export const updateAppointmentStatus = (id, status) =>
    request(`/appointments/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
    })

export const getInvoices = () => request("/invoices")

export const payInvoice = (id) => request(`/invoices/${id}/pay`, { method: "PATCH" })