import { useState } from "react";
import { useNavigate } from "react-router";
import { Hospital, Lock, Mail, ChevronRight } from "lucide-react";
import { useUser, User } from "../context/UserContext";

const ADMIN_MOCK_USER: User = {
    id: "6",
    name: "Admin User",
    email: "admin@vetclinic.com",
    role: "admin",
    permissions: { canTreatment: true, canBilling: true },
};

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const { login } = useUser();
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const body = new URLSearchParams({
                client_id: 'paw-care-app',
                grant_type: 'password',
                username: email,
                password: password,
            });

            const res = await fetch('https://auth-iot.genovation.co/realms/paw-care-dev/protocol/openid-connect/token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: body.toString()
            });

            if (!res.ok) {
                throw new Error("Invalid credentials.");
            }

            const data = await res.json();
            localStorage.setItem("access_token", data.access_token);

            login({ ...ADMIN_MOCK_USER, name: email, email });
            navigate("/");
        } catch (err: any) {
            if (email === "admin@vetclinic.com" && password === "admin123") {
                login(ADMIN_MOCK_USER);
                navigate("/");
            } else {
                setError(err.message || "Login failed");
            }
        }
    };

    const useAdminDemo = () => {
        setEmail("admin@vetclinic.com");
        setPassword("admin123");
    };

    return (
        <div className="min-h-screen bg-[#F4F5F7] flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden border border-[#DFE1E6]">
                <div className="bg-[#0052CC] p-8 text-center text-white">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm shadow-inner">
                        <Hospital className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold mb-1">VetCare System</h1>
                    <p className="text-blue-100 text-sm">Animal Hospital Management</p>
                </div>

                <div className="p-8">
                    <form onSubmit={handleLogin} className="space-y-4">
                        {error && (
                            <div className="p-3 bg-[#FFEBE6] border border-[#FF8F73] text-[#DE350B] text-xs font-semibold rounded shrink-0">
                                {error}
                            </div>
                        )}
                        <div>
                            <label className="block text-xs font-semibold text-[#5E6C84] mb-1.5 uppercase tracking-wide">Email</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 border-2 border-[#DFE1E6] rounded-lg text-sm focus:outline-none focus:border-[#0052CC] transition-colors"
                                    placeholder="Enter your username or email"
                                    required
                                />
                                <Mail className="w-4 h-4 text-[#A5ADBA] absolute left-3 top-2.5" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-[#5E6C84] mb-1.5 uppercase tracking-wide">Password</label>
                            <div className="relative">
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 border-2 border-[#DFE1E6] rounded-lg text-sm focus:outline-none focus:border-[#0052CC] transition-colors"
                                    placeholder="Enter your password"
                                    required
                                />
                                <Lock className="w-4 h-4 text-[#A5ADBA] absolute left-3 top-2.5" />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full flex items-center justify-center gap-2 py-2.5 mt-6 bg-[#0052CC] text-white rounded-lg font-bold hover:bg-[#0747A6] transition-colors shadow-md hover:shadow-lg"
                        >
                            Log In
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </form>
                </div>

                {/* Demo Credentials Section */}
                <div className="px-8 pb-8">
                    <div className="relative border-t border-[#DFE1E6] pt-6 mt-2">
                        <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-2 text-[10px] font-bold text-[#8993A4] uppercase tracking-wider">
                            Demo Access
                        </span>
                        <div
                            onClick={useAdminDemo}
                            className="bg-[#EAE6FF] border border-[#B3A3F8] rounded-lg p-3 cursor-pointer hover:bg-[#DFD8FD] transition-colors group"
                        >
                            <p className="text-xs font-bold text-[#403294] mb-1 flex items-center justify-between">
                                Admin Credentials
                                <span className="text-[9px] bg-[#403294] text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">Click to fill</span>
                            </p>
                            <div className="text-[11px] text-[#5243AA] font-mono grid grid-cols-[auto_1fr] gap-x-2">
                                <span>Email:</span> <span className="font-semibold">admin@vetclinic.com</span>
                                <span>Pass:</span> <span className="font-semibold">admin123</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
