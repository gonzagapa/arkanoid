import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a Arcade Vault o crea tu cuenta.",
};

export default function LoginPage() {
  return <AuthForm />;
}
