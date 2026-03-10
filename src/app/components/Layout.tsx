import { Link, useNavigate, useLocation, Navigate } from "react-router";
import { Home, Users, PawPrint, Plus, Menu, X, ChevronDown, Settings, Moon, Sun, User, LogOut, Hospital, UserCog, ShoppingBag, Factory as FactoryIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { useUser } from "../context/UserContext";

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function Layout({ children, title }: LayoutProps) {
  const location = useLocation();
  const { user: currentUser, logout } = useUser();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [language, setLanguage] = useState("en");
  const [theme, setTheme] = useState("light");

  // User work location
  const [selectedHospital, setSelectedHospital] = useState("VetClinic Main");
  const [selectedDepartment, setSelectedDepartment] = useState("Medical Records");

  const hospitals = [
    "VetClinic Main",
    "VetClinic Branch 1",
    "VetClinic Branch 2",
    "VetClinic Emergency Center",
  ];

  const departments = [
    "Medical Records",
    "Examination Room 1",
    "Examination Room 2",
    "Billing",
  ];

  const languages = [
    { code: "en", name: "English", flag: "🇬🇧" },
    { code: "th", name: "ไทย", flag: "🇹🇭" },
    { code: "zh", name: "中文", flag: "🇨🇳" },
  ];

  // Load saved preferences
  useEffect(() => {
    const savedLang = localStorage.getItem("language") || "en";
    const savedTheme = localStorage.getItem("theme") || "light";
    const savedHospital = localStorage.getItem("selectedHospital") || "VetClinic Main";
    const savedDepartment = localStorage.getItem("selectedDepartment") || "Medical Records";

    setLanguage(savedLang);
    setTheme(savedTheme);
    setSelectedHospital(savedHospital);
    setSelectedDepartment(savedDepartment);

    // Apply theme
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    }
  }, []);

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    localStorage.setItem("language", lang);
  };

  const handleThemeToggle = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);

    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleHospitalChange = (hospital: string) => {
    setSelectedHospital(hospital);
    localStorage.setItem("selectedHospital", hospital);
  };

  const handleDepartmentChange = (department: string) => {
    setSelectedDepartment(department);
    localStorage.setItem("selectedDepartment", department);
  };

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  const allNavItems = [
    { path: "/", icon: Home, label: "Dashboard", adminOnly: false },
    { path: "/patients", icon: Users, label: "Patients", adminOnly: false },
    { path: "/orders", icon: ShoppingBag, label: "Orders", adminOnly: false },
    { path: "/factory", icon: FactoryIcon, label: "Factory", adminOnly: false },
    { path: "/user-management", icon: UserCog, label: "User Management", adminOnly: true },
  ];
  const navItems = allNavItems.filter(item => !item.adminOnly || currentUser?.role === "admin");

  // Export user settings for use in child components
  useEffect(() => {
    // Store in window object so Home component can access
    (window as any).userSettings = {
      hospital: selectedHospital,
      department: selectedDepartment,
    };

    // Trigger custom event when settings change
    window.dispatchEvent(new CustomEvent('userSettingsChanged', {
      detail: { hospital: selectedHospital, department: selectedDepartment }
    }));
  }, [selectedHospital, selectedDepartment]);

  return (
    <div className="flex h-screen bg-[#FAFBFC]">
      {/* Sidebar - Jira Style White */}
      <aside
        className={`${isSidebarOpen ? "w-56" : "w-0"
          } bg-white border-r border-[#DFE1E6] flex flex-col transition-all duration-300 overflow-hidden`}
      >
        {/* Logo */}
        <div className="h-14 flex items-center justify-between px-3 border-b border-[#DFE1E6] flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-[#0052CC] to-[#0747A6] rounded flex items-center justify-center shadow-sm">
              <PawPrint className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-[#172B4D] text-xs">VetClinic Pro</h1>
              <p className="text-[9px] text-[#5E6C84]">Nutrition System</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded transition-all text-xs ${active
                  ? "bg-[#DEEBFF] text-[#0052CC] font-semibold"
                  : "text-[#42526E] hover:bg-[#F4F5F7]"
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Profile Section */}
        <div className="p-2 border-t border-[#DFE1E6] flex-shrink-0">
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="w-full flex items-center gap-2 px-2 py-1.5 hover:bg-[#F4F5F7] rounded cursor-pointer transition-colors"
            >
              <div className="w-6 h-6 bg-gradient-to-br from-[#0052CC] to-[#0747A6] rounded-full flex items-center justify-center">
                <span className="text-[10px] font-semibold text-white">VT</span>
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-[10px] font-medium text-[#172B4D] truncate">Dr. Veterinarian</p>
                <p className="text-[9px] text-[#5E6C84] truncate">
                  {selectedDepartment}
                </p>
              </div>
              <ChevronDown className={`w-3 h-3 text-[#5E6C84] transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
            </button>

            {/* Profile Dropdown */}
            {showProfileMenu && (
              <div className="absolute bottom-full left-2 right-2 mb-1 bg-white border border-[#DFE1E6] rounded shadow-lg overflow-hidden z-50">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    // Navigate to profile page
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[#F4F5F7] transition-colors text-left"
                >
                  <User className="w-3.5 h-3.5 text-[#5E6C84]" />
                  <span className="text-[10px] text-[#172B4D]">Profile</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowSettingsModal(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[#F4F5F7] transition-colors text-left border-t border-[#DFE1E6]"
                >
                  <Settings className="w-3.5 h-3.5 text-[#5E6C84]" />
                  <span className="text-[10px] text-[#172B4D]">Settings</span>
                </button>
                <button
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[#F4F5F7] transition-colors text-left border-t border-[#DFE1E6]"
                >
                  <LogOut className="w-3.5 h-3.5 text-[#FF5630]" />
                  <span className="text-[10px] text-[#FF5630]">Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header - Enhanced Jira Style */}
        <header className="h-14 bg-white border-b border-[#DFE1E6] flex items-center justify-between px-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Toggle Sidebar Button */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#F4F5F7] transition-colors text-[#42526E]"
            >
              {isSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-br from-[#0052CC] to-[#0747A6] rounded flex items-center justify-center">
                <PawPrint className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-[#5E6C84]">VetClinic</span>
                <span className="text-[#5E6C84]">/</span>
                <span className="text-xs font-semibold text-[#172B4D]">{title || "Dashboard"}</span>
              </div>
            </div>

            {/* Current Location Badge */}
            <div className="hidden md:flex items-center gap-2 px-2.5 py-1 bg-[#E3FCEF] rounded">
              <Hospital className="w-3 h-3 text-[#00875A]" />
              <span className="text-[9px] font-medium text-[#00875A]">
                {selectedHospital} • {selectedDepartment}
              </span>
            </div>
          </div>


        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto bg-[#FAFBFC]">
          <div className="max-w-7xl mx-auto px-4 py-4">
            {children}
          </div>
        </div>
      </main>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowSettingsModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 border border-[#DFE1E6]" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-3 border-b border-[#DFE1E6]">
              <h3 className="font-semibold text-[#172B4D] text-sm">User Settings</h3>
              <p className="text-[10px] text-[#5E6C84] mt-0.5">
                Configure your work location and preferences
              </p>
            </div>

            <div className="p-4 space-y-4">
              {/* Work Location Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Hospital className="w-4 h-4 text-[#0052CC]" />
                  <h4 className="text-[11px] font-semibold text-[#172B4D] uppercase">Work Location</h4>
                </div>

                {/* Hospital Selection */}
                <div>
                  <label className="block text-[10px] font-medium text-[#5E6C84] mb-1.5">
                    Hospital / Branch
                  </label>
                  <select
                    value={selectedHospital}
                    onChange={(e) => handleHospitalChange(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#DFE1E6] rounded text-[11px] focus:outline-none focus:border-[#0052CC] transition-colors"
                  >
                    {hospitals.map((hospital) => (
                      <option key={hospital} value={hospital}>
                        {hospital}
                      </option>
                    ))}
                  </select>
                  <p className="text-[9px] text-[#5E6C84] mt-1">
                    Select your primary hospital location
                  </p>
                </div>

                {/* Department Selection */}
                <div>
                  <label className="block text-[10px] font-medium text-[#5E6C84] mb-1.5">
                    Department / Room
                  </label>
                  <select
                    value={selectedDepartment}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#DFE1E6] rounded text-[11px] focus:outline-none focus:border-[#0052CC] transition-colors"
                  >
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  <p className="text-[9px] text-[#5E6C84] mt-1">
                    Your default department filter will be set based on this
                  </p>
                </div>
              </div>

              <div className="border-t border-[#DFE1E6] pt-4 space-y-3">
                {/* Language Setting */}
                <div>
                  <label className="block text-[10px] font-medium text-[#5E6C84] mb-2">
                    Language
                  </label>
                  <div className="flex gap-2">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => handleLanguageChange(lang.code)}
                        className={`flex-1 flex flex-col items-center gap-1.5 px-3 py-2.5 rounded border-2 transition-all ${language === lang.code
                          ? "border-[#0052CC] bg-[#DEEBFF]"
                          : "border-[#DFE1E6] hover:border-[#C1C7D0] hover:bg-[#F4F5F7]"
                          }`}
                      >
                        <span className="text-2xl">{lang.flag}</span>
                        <span className={`text-[10px] font-medium ${language === lang.code ? "text-[#0052CC]" : "text-[#172B4D]"
                          }`}>
                          {lang.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Theme Setting */}
                <div>
                  <label className="block text-[10px] font-medium text-[#5E6C84] mb-2">
                    Theme
                  </label>
                  <div className="flex items-center justify-between px-3 py-2.5 bg-[#F4F5F7] rounded">
                    <div className="flex items-center gap-2">
                      <Sun className="w-4 h-4 text-[#FF991F]" />
                      <span className="text-[11px] text-[#172B4D]">Light</span>
                    </div>

                    {/* Toggle Switch */}
                    <button
                      onClick={handleThemeToggle}
                      className={`relative w-12 h-6 rounded-full transition-colors ${theme === "dark" ? "bg-[#0052CC]" : "bg-[#C1C7D0]"
                        }`}
                    >
                      <div
                        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${theme === "dark" ? "translate-x-6" : "translate-x-0.5"
                          }`}
                      />
                    </button>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#172B4D]">Dark</span>
                      <Moon className="w-4 h-4 text-[#6554C0]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#DFE1E6] flex justify-end gap-2">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-3 py-1.5 text-[10px] text-[#172B4D] hover:bg-[#F4F5F7] rounded transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-3 py-1.5 bg-[#0052CC] text-white rounded hover:bg-[#0747A6] transition-colors text-[10px] font-medium"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}