import type { Metadata } from "next";
import { LoginPage } from "@/components/auth/LoginPage";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export const metadata: Metadata = {
  title: "Molbozor · Admin Login",
  description: "Molbozor admin paneliga xavfsiz kirish sahifasi.",
};

export default function LoginRoutePage() {
  return (
    <ProtectedRoute>
      <LoginPage />
    </ProtectedRoute>
  );
}

