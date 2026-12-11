import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  ChevronDown,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  User,
  UserPlus,
} from "lucide-react";

import { apiFetch } from "../utils/api";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSubmitting(true);

    const form = e.currentTarget;

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      password: form.password.value,
      role: form.role.value,
    };

    try {
      const res = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data?.success) {
        login(data.token, data.user);
        navigate("/", { replace: true });
      } else {
        setError(
          data?.message || "Registration failed."
        );
      }
    } catch {
      setError(
        "Could not reach the server. Is the backend running?"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="
        flex w-full items-center justify-center
        font-['Times_New_Roman']
      "
    >
      {/* Registration card */}
      <section
        className="
          relative w-full max-w-[500px]
          overflow-hidden rounded-[32px]
          border border-white/90
          bg-white/[0.82]
          shadow-[0_28px_75px_rgba(14,116,144,0.22)]
          backdrop-blur-xl
        "
      >
        {/* Gradient top border */}
        <div
          className="
            absolute inset-x-0 top-0 h-[7px]
            bg-gradient-to-r
            from-blue-600
            via-cyan-500
            to-emerald-500
          "
        />

        <div className="px-6 pb-7 pt-6 sm:px-9 sm:pb-8 sm:pt-7">
          {/* Top icon */}
          <div className="flex justify-center">
            <div className="relative">
              {/* Icon glow */}
              <div
                className="
                  absolute inset-0 scale-125
                  rounded-full
                  bg-cyan-300/30 blur-xl
                "
              />

              {/* Icon circle */}
              <div
                className="
                  relative flex h-[82px] w-[82px]
                  items-center justify-center
                  rounded-full border-[9px]
                  border-sky-100/90
                  bg-gradient-to-br
                  from-blue-600
                  via-cyan-500
                  to-emerald-500
                  text-white
                  shadow-[0_12px_28px_rgba(14,165,233,0.28)]
                "
              >
                <UserPlus
                  className="h-9 w-9"
                  strokeWidth={2}
                />
              </div>
            </div>
          </div>

          {/* Heading */}
          <div className="mt-2 text-center">
            <h1
              className="
                text-3xl font-bold
                leading-tight text-[#082b61]
                sm:text-[38px]
              "
            >
              Create your account
            </h1>

            <p className="mt-1 text-base text-[#33527e] sm:text-lg">
              Register as a student or teacher.
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="
                mt-4 rounded-xl
                border border-red-200
                bg-red-50 px-4 py-3
                text-sm font-medium text-red-600
              "
            >
              {error}
            </div>
          )}

          {/* Registration form */}
          <form
            onSubmit={handleSubmit}
            className="mt-5 space-y-3"
          >
            {/* Full name */}
            <fieldset>
              <label
                htmlFor="name"
                className="
                  mb-1.5 block text-base
                  font-bold text-[#082b61]
                "
              >
                Full name
              </label>

              <div className="group relative">
                <User
                  className="
                    pointer-events-none
                    absolute left-4 top-1/2
                    h-5 w-5 -translate-y-1/2
                    text-[#0b4c93] transition
                    group-focus-within:text-blue-600
                  "
                />

                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="e.g. Ayesha Rahman"
                  className="
                    h-[46px] w-full rounded-xl
                    border border-blue-200
                    bg-white/55 py-3 pl-12 pr-4
                    text-base text-[#082b61]
                    outline-none transition
                    placeholder:text-slate-400

                    hover:border-blue-300
                    hover:bg-white

                    focus:border-blue-500
                    focus:bg-white
                    focus:ring-4
                    focus:ring-blue-100
                  "
                />
              </div>
            </fieldset>

            {/* Email */}
            <fieldset>
              <label
                htmlFor="email"
                className="
                  mb-1.5 block text-base
                  font-bold text-[#082b61]
                "
              >
                Email
              </label>

              <div className="group relative">
                <Mail
                  className="
                    pointer-events-none
                    absolute left-4 top-1/2
                    h-5 w-5 -translate-y-1/2
                    text-[#0b4c93] transition
                    group-focus-within:text-blue-600
                  "
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@campus.edu"
                  className="
                    h-[46px] w-full rounded-xl
                    border border-blue-200
                    bg-white/55 py-3 pl-12 pr-4
                    text-base text-[#082b61]
                    outline-none transition
                    placeholder:text-slate-400

                    hover:border-blue-300
                    hover:bg-white

                    focus:border-blue-500
                    focus:bg-white
                    focus:ring-4
                    focus:ring-blue-100
                  "
                />
              </div>
            </fieldset>

            {/* Password */}
            <fieldset>
              <label
                htmlFor="password"
                className="
                  mb-1.5 block text-base
                  font-bold text-[#082b61]
                "
              >
                Password
              </label>

              <div className="group relative">
                <LockKeyhole
                  className="
                    pointer-events-none
                    absolute left-4 top-1/2
                    h-5 w-5 -translate-y-1/2
                    text-[#0b4c93] transition
                    group-focus-within:text-blue-600
                  "
                />

                <input
                  id="password"
                  name="password"
                  type={
                    showPassword ? "text" : "password"
                  }
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  className="
                    h-[46px] w-full rounded-xl
                    border border-blue-200
                    bg-white/55 py-3 pl-12 pr-12
                    text-base text-[#082b61]
                    outline-none transition
                    placeholder:text-slate-400

                    hover:border-blue-300
                    hover:bg-white

                    focus:border-blue-500
                    focus:bg-white
                    focus:ring-4
                    focus:ring-blue-100
                  "
                />

                {/* Password show/hide */}
                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (current) => !current
                    )
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  className="
                    absolute right-4 top-1/2
                    -translate-y-1/2
                    rounded-md p-1
                    text-[#082b61] transition

                    hover:bg-blue-100
                    hover:text-blue-600

                    focus:outline-none
                    focus:ring-2
                    focus:ring-blue-300
                  "
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </fieldset>

            {/* Role selector */}
            <fieldset>
              <label
                htmlFor="role"
                className="
                  mb-1.5 block text-base
                  font-bold text-[#082b61]
                "
              >
                I am a
              </label>

              <div className="group relative">
                <GraduationCap
                  className="
                    pointer-events-none
                    absolute left-4 top-1/2 z-10
                    h-5 w-5 -translate-y-1/2
                    text-[#0b4c93] transition
                    group-focus-within:text-blue-600
                  "
                />

                <select
                  id="role"
                  name="role"
                  required
                  defaultValue="student"
                  className="
                    h-[46px] w-full
                    appearance-none rounded-xl
                    border border-blue-200
                    bg-white/55 py-2
                    pl-12 pr-12
                    text-base font-semibold
                    text-[#082b61]
                    outline-none transition

                    hover:border-blue-300
                    hover:bg-white

                    focus:border-blue-500
                    focus:bg-white
                    focus:ring-4
                    focus:ring-blue-100
                  "
                >
                  <option value="student">
                    Student
                  </option>

                  <option value="teacher">
                    Teacher
                  </option>
                </select>

                <ChevronDown
                  className="
                    pointer-events-none
                    absolute right-4 top-1/2
                    h-5 w-5 -translate-y-1/2
                    text-[#082b61]
                  "
                />
              </div>
            </fieldset>

            {/* Register button */}
            <button
              type="submit"
              disabled={submitting}
              className="
                group flex h-[52px] w-full
                items-center justify-center
                gap-3 rounded-xl

                bg-gradient-to-r
                from-blue-600
                via-cyan-500
                to-emerald-500

                px-6 text-lg
                font-bold text-white

                shadow-[0_12px_25px_rgba(14,165,233,0.25)]
                transition duration-300

                hover:-translate-y-0.5
                hover:shadow-[0_16px_32px_rgba(14,165,233,0.35)]

                focus:outline-none
                focus:ring-4
                focus:ring-cyan-200

                disabled:cursor-not-allowed
                disabled:opacity-60
                disabled:hover:translate-y-0
              "
            >
              <span>
                {submitting
                  ? "Creating account..."
                  : "Register"}
              </span>

              {!submitting && (
                <ArrowRight
                  className="
                    h-5 w-5
                    transition-transform
                    duration-300
                    group-hover:translate-x-1
                  "
                />
              )}

              {submitting && (
                <span
                  className="
                    h-5 w-5 animate-spin
                    rounded-full border-2
                    border-white/40 border-t-white
                  "
                />
              )}
            </button>
          </form>

          {/* Login link */}
          <p
            className="
              mt-4 text-center
              text-base text-[#33527e]
            "
          >
            Already have an account?{" "}
            <Link
              to="/login"
              className="
                font-bold text-blue-700
                underline decoration-blue-300
                underline-offset-4 transition
                hover:text-emerald-600
              "
            >
              Log in
            </Link>
          </p>

          {/* Bottom decoration */}
          <div className="mt-5 flex items-center gap-3">
            <span
              className="
                h-px flex-1
                bg-gradient-to-r
                from-transparent
                to-slate-200
              "
            />

            <span className="h-1 w-8 rounded-full bg-orange-400" />

            <span
              className="
                h-px flex-1
                bg-gradient-to-l
                from-transparent
                to-slate-200
              "
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Register;