import { Navigate } from "react-router-dom"

export default function RequireRole({ role, children }) {
    const token = localStorage.getItem("access_token")
    const userRole = localStorage.getItem("userRole")

    if (!token || userRole !== role) {
        return (
            <Navigate
                to="/login"
                replace
            />
        )
    }

    return children
}