import Logo from "../ui/Logo";
import Card from "../ui/Card";
import AuthBackground from "./AuthBackground";

// Shared frame for the login and register pages.
export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-page">
      <AuthBackground />

      <div className="absolute left-6 top-6 z-10 sm:left-10 sm:top-8">
        <Logo />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-5 py-24">
        <div className="w-full max-w-sm rounded-2xl shadow-xl shadow-primary-200/50">
          <Card padding="p-8">
            <h1 className="text-2xl font-bold text-ink">{title}</h1>
            <p className="mb-6 mt-1 text-sm text-muted">{subtitle}</p>
            {children}
            <p className="mt-6 border-t border-line pt-5 text-center text-sm text-muted">{footer}</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
