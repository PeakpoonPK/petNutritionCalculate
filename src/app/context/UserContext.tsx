import { createContext, useContext, useState, ReactNode, useEffect } from "react";

export type UserRole = "admin" | "receptionist" | "doctor" | "billing";

export interface UserPermissions {
    canTreatment: boolean;  // permission การตรวจรักษา → เห็น Start Treatment
    canBilling: boolean;    // permission การเก็บเงิน → เห็น Billing Detail
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    permissions: UserPermissions;
}

const ROLE_PERMISSIONS: Record<UserRole, UserPermissions> = {
    admin: { canTreatment: true, canBilling: true },
    receptionist: { canTreatment: false, canBilling: false },
    doctor: { canTreatment: true, canBilling: false },
    billing: { canTreatment: false, canBilling: true },
};

interface UserContextType {
    user: User | null;
    login: (u: User) => void;
    logout: () => void;
    setRole: (role: UserRole) => void;
}

const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem("auth_user");
        if (storedUser) setUser(JSON.parse(storedUser));
        setIsLoaded(true);
    }, []);

    const login = (u: User) => {
        setUser(u);
        localStorage.setItem("auth_user", JSON.stringify(u));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("auth_user");
    };

    const setRole = (role: UserRole) => {
        if (!user) return;
        const updated = { ...user, role, permissions: ROLE_PERMISSIONS[role] };
        setUser(updated);
        localStorage.setItem("auth_user", JSON.stringify(updated));
    };

    if (!isLoaded) return null; // Avoid hydration mismatch or flashing login

    return (
        <UserContext.Provider value={{ user, login, logout, setRole }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const ctx = useContext(UserContext);
    if (!ctx) throw new Error("useUser must be used within UserProvider");
    return ctx;
}
