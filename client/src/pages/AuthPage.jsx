import { useLocation, useNavigate } from "react-router-dom";
import Logo from "../components/ui/Logo";
import AuthArt from "../components/auth/AuthArt";
import { LoginForm, RegisterForm } from "../components/auth/AuthForms";

// One page for both /login and /register. Switching between them slides the
// picture and the form past each other, like the reference design.
const slide = "transition-transform duration-700 ease-in-out motion-reduce:transition-none";

const tabClass = (visible) =>
  `absolute top-0 bg-white px-5 py-3 text-xs font-semibold uppercase tracking-widest text-primary-700 shadow-sm transition-[opacity,visibility] hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
    visible ? "visible opacity-100 duration-500 delay-300" : "invisible opacity-0 duration-200"
  }`;

export default function AuthPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isLogin = pathname !== "/register";

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4 py-10">
      <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-surface shadow-xl shadow-primary-200/50 md:h-[38rem]">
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

        {/* Forms */}
        <div
          className={`relative p-8 sm:p-10 md:absolute md:inset-y-0 md:left-0 md:flex md:w-1/2 md:items-center ${slide} ${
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
