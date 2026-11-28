import { useLocation, useNavigate } from "react-router-dom";
import Logo from "../components/ui/Logo";
import ThemeToggle from "../components/ui/ThemeToggle";
import AuthArt from "../components/auth/AuthArt";
import { LoginForm, RegisterForm } from "../components/auth/AuthForms";

// One page for both /login and /register. Switching between them slides the
// picture and the form past each other.
const slide = "transition-transform duration-700 ease-in-out motion-reduce:transition-none";

const tabClass = (visible) =>
  `absolute top-0 rounded-full bg-surface px-4 py-2.5 text-xs font-semibold text-brand shadow-sm transition-[opacity,visibility] hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
    visible ? "visible opacity-100 duration-500 delay-300" : "invisible opacity-0 duration-200"
  }`;

export default function AuthPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isLogin = pathname !== "/register";

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-page px-4 py-16">
      <ThemeToggle className="absolute right-4 top-4" />

      <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-line bg-surface/80 shadow-2xl shadow-primary-600/20 backdrop-blur">
        {/* Picture. Hidden on phones, where the form gets the whole card. */}
        <div
          className={`absolute inset-y-0 left-0 hidden w-1/2 md:block ${slide} ${
            isLogin ? "translate-x-full" : "translate-x-0"
          }`}
        >
          <AuthArt />
          <button type="button" onClick={() => navigate("/register")} className={`left-0 ${tabClass(isLogin)}`}>
            Sign up →
          </button>
          <button type="button" onClick={() => navigate("/login")} className={`right-0 ${tabClass(!isLogin)}`}>
            ← Log in
          </button>
        </div>

        {/* Forms. This half sets the height of the card, so a longer form never gets cut off. */}
        <div
          className={`relative p-8 sm:p-10 md:flex md:min-h-[36rem] md:w-1/2 md:items-center ${slide} ${
            isLogin ? "md:translate-x-0" : "md:translate-x-full"
          }`}
        >
          <div className="w-full">
            <div className="mb-8">
              <Logo />
            </div>
            <div className="grid">
              <LoginForm active={isLogin} />
              <RegisterForm active={!isLogin} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
