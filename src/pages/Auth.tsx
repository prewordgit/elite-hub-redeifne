import { useState, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, ArrowRight, AlertCircle } from "lucide-react";

export function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!identifier.trim()) {
      setError("Please enter your Mobile number or Email address.");
      return;
    }

    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    // Validate if it is a valid email or mobile number
    const isEmail = identifier.includes("@");
    const cleanPhone = identifier.replace(/[\s\-()]/g, "");
    const isPhone = /^\+?[0-9]{8,15}$/.test(cleanPhone);

    if (!isEmail && !isPhone) {
      setError("Please enter a valid Mobile number or Email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    // Success action
    if (isLogin) {
      navigate("/dashboard");
    } else {
      if (!fullName.trim()) {
        setError("Please enter your full name.");
        return;
      }
      setIsLogin(true);
      setIdentifier("");
      setPassword("");
      setFullName("");
      alert("Account created successfully! Please sign in.");
    }
  };

  return (
    <main className="min-h-[80vh] flex items-center justify-center py-12 px-4 md:px-8 bg-gray-50 flex-grow">
      <div className="max-w-md w-full bg-white p-8 md:p-12 border border-gray-100">
        <div className="text-center mb-10">
          <h2 className="font-black text-2xl tracking-tight mb-2 text-brand-black">
            {isLogin ? "Welcome! Login to get started" : "Create Account"}
          </h2>
          <p className="text-gray-500 text-[13px] font-medium leading-relaxed mt-4">
            {isLogin
              ? "Enter your credentials to access your account."
              : "Join Elite Hub to get early access to drops and exclusive offers."}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-2 border-red-500 text-red-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
          {!isLogin && (
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-brand-black mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setError("");
                }}
                placeholder="John Doe"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 text-[13px] font-medium focus:outline-none focus:border-brand-black transition-colors placeholder:text-gray-400 rounded-none"
              />
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-brand-black mb-2">
              Mobile number / Email
            </label>
            <div className="relative border border-gray-200 bg-gray-50 focus-within:border-brand-black transition-colors overflow-hidden">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setError("");
                }}
                placeholder="Mobile number / Email"
                className="w-full py-3 pr-4 pl-12 bg-transparent focus:outline-none text-[13px] font-medium placeholder:text-gray-400 rounded-none"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-brand-black">
                Password
              </label>
              {isLogin && (
                <button
                  type="button"
                  className="text-[10px] uppercase font-bold tracking-widest text-gray-400 hover:text-brand-orange transition-colors"
                >
                  Forgot?
                </button>
              )}
            </div>
            <div className="relative border border-gray-200 bg-gray-50 focus-within:border-brand-black transition-colors overflow-hidden">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="••••••••"
                className="w-full py-3 pr-4 pl-12 bg-transparent focus:outline-none text-[13px] font-medium placeholder:text-gray-400 rounded-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-brand-black text-white text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-brand-orange transition-colors flex justify-center items-center gap-2 group mt-8"
          >
            {isLogin ? "Sign In" : "Sign Up"}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-8 text-center border-t border-gray-100 pt-8">
          <p className="text-[12px] font-medium text-gray-500">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
              }}
              className="font-bold text-brand-black hover:text-brand-orange transition-colors uppercase tracking-widest ml-2 text-[10px]"
            >
              {isLogin ? "Create One" : "Sign In"}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
