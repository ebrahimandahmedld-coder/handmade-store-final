"use client";
import { useActionState } from "react";
import { login } from "@/lib/actions/admin";
export default function Login() {
  const [error, action, busy] = useActionState(login, "");
  return (
    <form action={action} className="mx-auto grid max-w-sm gap-3 px-5 py-16">
      <h1 className="text-2xl font-extrabold text-heading">دخول المدير</h1>
      <input name="email" type="email" required placeholder="البريد" aria-label="البريد" className="field" />
      <input name="password" type="password" required placeholder="كلمة السر" aria-label="كلمة السر" className="field" />
      <p role="alert">{error}</p><button disabled={busy} className="btn">دخول</button>
    </form>
  );
}
