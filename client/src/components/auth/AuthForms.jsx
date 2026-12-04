import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { PASSWORD_MAX_LENGTH, unmetRules } from "../../utils/passwordPolicy";
import Alert from "../ui/Alert";
import PasswordRules from "./PasswordRules";

// Boxed input used on the login and sign up card.
function Field({ label, inputClassName = "", ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
      <input
        {...props}
        className={`block w-full rounded-md border border-field bg-surface px-3 py-2.5 text-sm text-ink transition placeholder:text-subtle focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-200 ${inputClassName}`}
      />
    </label>
  );
}

// A password field with a Show / Hide button, so people can check what they typed.
function PasswordField({ label, ...props }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <Field label={label} type={shown ? "text" : "password"} inputClassName="pr-14" {...props} />
      <button
        type="button"
        onClick={() => setShown(!shown)}
        aria-pressed={shown}
        aria-label={shown ? "Hide password" : "Show password"}
        className="absolute bottom-2.5 right-3 text-xs font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
      >
        {shown ? "Hide" : "Show"}
      </button>
    </div>
  );
}

function SubmitButton({ loading, loadingText, children }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="mt-2 inline-flex w-full items-center justify-center rounded-md bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? loadingText : children}
    </button>
  );
}

// Both forms stay on the page and fade in and out, so the card can slide smoothly between them.
const formClass = (active) =>
  `col-start-1 row-start-1 flex flex-col gap-5 transition-[opacity,visibility] ${
    active ? "visible opacity-100 duration-500 delay-300" : "invisible opacity-0 duration-200"
  }`;

export function LoginForm({ active }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login", form);
      login(res.data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "We couldn't log you in. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={formClass(active)} aria-hidden={!active}>
      <div>
        <h1 className="text-2xl font-semibold text-ink">Log in</h1>
        <p className="mt-1 text-sm text-muted">Welcome back. See your skill dashboard.</p>
      </div>

      <Alert tone="error">{error}</Alert>

      <Field
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={form.email}
        onChange={handleChange}
        required
      />
      <PasswordField
        label="Password"
        name="password"
        autoComplete="current-password"
        placeholder="Your password"
        value={form.password}
        onChange={handleChange}
        required
      />

      <div className="-mt-2 text-right">
        <Link to="/forgot-password" className="text-xs font-semibold text-brand hover:underline">
          Forgot password?
        </Link>
      </div>

      <SubmitButton loading={loading} loadingText="Logging in...">
        Log in
      </SubmitButton>

      <p className="text-center text-sm text-muted">
        New to SkillDNA?{" "}
        <Link to="/register" className="font-semibold text-brand hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ active }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (unmetRules(form.password).length > 0) {
      setError("Your password doesn't meet all the requirements below yet.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/register", { ...form, name: form.name.trim() });
      login(res.data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "We couldn't create your account. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={formClass(active)} aria-hidden={!active}>
      <div>
        <h1 className="text-2xl font-semibold text-ink">Sign up</h1>
        <p className="mt-1 text-sm text-muted">Start tracking your real technical skills.</p>
      </div>

      <Alert tone="error">{error}</Alert>

      <Field
        label="Full name"
        type="text"
        name="name"
        autoComplete="name"
        placeholder="Your name"
        value={form.name}
        onChange={handleChange}
        required
      />
      <Field
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={form.email}
        onChange={handleChange}
        required
      />
      <div className="flex flex-col gap-3">
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          placeholder="Choose a password"
          maxLength={PASSWORD_MAX_LENGTH}
          aria-describedby="password-rules"
          value={form.password}
          onChange={handleChange}
          required
        />
        <PasswordRules id="password-rules" password={form.password} />
      </div>

      <SubmitButton loading={loading} loadingText="Creating account...">
        Create account
      </SubmitButton>

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
