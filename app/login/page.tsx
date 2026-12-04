"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function LoginPage() {
  const router = useRouter();

  // State untuk menyimpan inputan user
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // State untuk handling loading dan error
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Validasi client-side (Tugas 1)
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isPasswordValid = password.length >= 6;
  const isFormValid = isEmailValid && isPasswordValid;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // Pengaman tambahan jika form disubmit lewat tombol Enter
    if (!isFormValid) return;

    setLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const responseData: unknown = await response.json();
      const data =
        responseData && typeof responseData === "object"
          ? (responseData as Record<string, unknown>)
          : {};

      if (!response.ok) {
        const message =
          typeof data.message === "string"
            ? data.message
            : typeof data.error === "string"
              ? data.error
              : "Gagal melakukan login";
        throw new Error(message);
      }

      const nestedData =
        data.data && typeof data.data === "object"
          ? (data.data as Record<string, unknown>)
          : {};
      const token =
        data.token ??
        data.access_token ??
        nestedData.token ??
        nestedData.access_token;

      if (typeof token !== "string" || !token) {
        throw new Error("Token tidak ditemukan pada respons API");
      }

      Cookies.remove("token", { path: "/" });
      Cookies.set("token", token, { expires: 1 });

      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Terjadi kesalahan pada server"
      );
    } finally {
      setLoading(false);
    }
  };

  const buttonDisabled = loading || !isFormValid;

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Login Sistem
        </h1>

        {errorMsg && (
          <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="admin@example.com"
              required
            />
            {email && !isEmailValid && (
              <p className="text-xs text-red-600 mt-1">
                Format email tidak valid
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="••••••••"
              required
            />
            {password && !isPasswordValid && (
              <p className="text-xs text-red-600 mt-1">
                Password minimal 6 karakter
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={buttonDisabled}
            className={`w-full py-2 px-4 rounded-md text-white font-semibold transition ${
              buttonDisabled
                ? "bg-blue-300 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </div>
    </main>
  );
}