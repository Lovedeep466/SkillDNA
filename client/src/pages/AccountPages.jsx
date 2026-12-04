import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { unmetRules } from "../utils/passwordPolicy";
import PasswordRules from "../components/auth/PasswordRules";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Logo from "../components/ui/Logo";

const errorOf = (err, fallback) => err.response?.data?.message || fallback;

function Shell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8">
          <Logo />
        </div>
        <Card padding="p-8">
          <h1 className="text-2xl font-semibold text-ink">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-muted">{subtitle}</p>
          {children}
        </Card>
      </div>
    </div>
  );
}

// Counts down the wait before another code can be requested.
function useCooldown() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (seconds <= 0) return undefined;
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  return [seconds, setSeconds];
}

// Step 1: enter email. Step 2: enter the code and a new password. Step 3: done.
export function ForgotPasswordPage() {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useCooldown();

  const requestCode = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setInfo(res.data.message);
      setStep("reset");
      setCooldown(60);
    } catch (err) {
      setError(errorOf(err, "We couldn't send a code. Try again."));
      if (err.response?.status === 429) setCooldown(60);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError("");
    if (unmetRules(password).length > 0) {
      setError("Your new password doesn't meet all the requirements yet.");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/auth/reset-password", { email, otp: code, password });
      setInfo(res.data.message);
      setStep("done");
    } catch (err) {
      setError(errorOf(err, "We couldn't reset your password. Try again."));
    } finally {
      setLoading(false);
    }
  };

  if (step === "done") {
    return (
      <Shell title="Password reset" subtitle="Your password has been changed.">
        <Alert tone="success" className="mb-6">
          {info}
        </Alert>
        <Button as={Link} to="/login" className="w-full">
          Go to login
        </Button>
      </Shell>
    );
  }

  if (step === "email") {
    return (
      <Shell title="Forgot password" subtitle="Enter your email and we will send you a 6-digit code.">
        <form onSubmit={requestCode} className="flex flex-col gap-4">
          <Alert tone="error">{error}</Alert>
          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" loading={loading} loadingText="Sending..." className="w-full">
            Send code
          </Button>
        </form>
        <p className="mt-5 text-center text-sm">
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Back to login
          </Link>
        </p>
      </Shell>
    );
  }

  return (
    <Shell title="Set a new password" subtitle={`Enter the code sent to ${email}.`}>
      <form onSubmit={resetPassword} className="flex flex-col gap-4">
        <Alert tone="error">{error}</Alert>
        <Alert tone="success">{info}</Alert>
        <Input
          label="Verification code"
          name="code"
          inputMode="numeric"
          maxLength={6}
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          required
        />
        <div className="flex flex-col gap-3">
          <Input
            label="New password"
            name="password"
            type="password"
            placeholder="Choose a new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <PasswordRules password={password} />
        </div>
        <Button type="submit" loading={loading} loadingText="Resetting..." className="w-full">
          Reset password
        </Button>
      </form>
      <div className="mt-5 flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={requestCode}
          disabled={cooldown > 0 || loading}
          className="font-semibold text-brand hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:no-underline"
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
        </button>
        <Link to="/login" className="text-muted hover:text-ink">
          Back to login
        </Link>
      </div>
    </Shell>
  );
}
