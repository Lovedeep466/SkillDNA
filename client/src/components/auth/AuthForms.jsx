import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Alert from "../ui/Alert";

// Underline-style field used on the login and sign up card.
function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold uppercase tracking-widest text-muted">{label}</span>
      <input
        {...props}
        className="mt-1 block w-full border-0 border-b border-line bg-transparent px-0 py-2 text-sm text-ink transition placeholder:text-subtle focus:border-primary-600 focus:outline-none focus:ring-0"
      />
    </label>
  );
}

function SubmitButton({ loading, loadingText, children }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="mx-auto mt-2 inline-flex min-w-44 items-center justify-center rounded-full bg-primary-600 px-10 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:cursor-not-allowed disabled:opacity-60"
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
        <h1 className="text-3xl font-bold text-ink">Log in</h1>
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
      <Field
        label="Password"
        type="password"
        name="password"
        autoComplete="current-password"
        placeholder="Your password"
        value={form.password}
        onChange={handleChange}
        required
      />

      <SubmitButton loading={loading} loadingText="Logging in...">
        Log in
      </SubmitButton>

      <p className="text-center text-sm text-muted">
        New to SkillDNA?{" "}
        <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-700">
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
    setLoading(true);
    try {
      const res = await api.post("/auth/register", form);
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
        <h1 className="text-3xl font-bold text-ink">Sign up</h1>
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
      <Field
        label="Password"
        type="password"
        name="password"
        autoComplete="new-password"
        placeholder="Choose a password"
        value={form.password}
        onChange={handleChange}
        required
      />

      <SubmitButton loading={loading} loadingText="Creating account...">
        Create account
      </SubmitButton>

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
          Log in
        </Link>
      </p>
    </form>
  );
}
