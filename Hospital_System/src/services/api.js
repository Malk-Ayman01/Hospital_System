
// const API_URL = (
//   import.meta.env.VITE_API_URL || "http://localhost:3000"
// ).replace(/\/+$/, "");

// export async function apiRequest(endpoint, options = {}) {
//   const token = localStorage.getItem("access_token");

//   const response = await fetch(`${API_URL}${endpoint}`, {
//     ...options,
//     headers: {
//       "Content-Type": "application/json",
//       ...(token ? { Authorization: `Bearer ${token}` } : {}),
//       ...options.headers,
//     },
//   });

//   const result = await response.json().catch(() => null);

//   if (!response.ok) {
//     throw new Error(result?.message || "API request failed");
//   }

//   return result;
// }


export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("access_token");

  const response = await fetch(`/api${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });


const text = await response.text();

console.log("Response status:", response.status);
console.log("Response URL:", response.url);
console.log("Content-Type:", response.headers.get("content-type"));
console.log("Response body:", text.slice(0, 500));

let result;

try {
  result = JSON.parse(text);
} catch {
  throw new Error("Server returned a non-JSON response");
}

if (!response.ok) {
  throw new Error(result?.message || "API request failed");
}

return result;

}