"use client";

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function PasswordField({ signup }: { signup: boolean }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div className="auth-password-field">
      <label htmlFor={id}>Kata sandi</label>
      <div className="auth-password-input">
        <input
          id={id}
          name="password"
          type={visible ? "text" : "password"}
          autoComplete={signup ? "new-password" : "current-password"}
          autoCapitalize="none"
          spellCheck={false}
          required
          minLength={signup ? 10 : 1}
          maxLength={128}
          placeholder={signup ? "Minimal 10 karakter" : "Kata sandi kamu"}
        />
        <button
          className="auth-password-toggle"
          type="button"
          aria-label="Tampilkan kata sandi"
          aria-pressed={visible}
          aria-controls={id}
          title={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          onClick={() => setVisible(value => !value)}
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
