import { Layout } from "../components/Layout";
import { useState } from "react";
import { UserCog, ShieldCheck, Plus, Pencil, Trash2, Check, X, AlertTriangle, Lock } from "lucide-react";
import { UserRole, UserPermissions } from "../context/UserContext";
import { useUser } from "../context/UserContext";

// ===== Types =====
interface SystemUser {
    id: string;
    name: string;
    email: string;
    role: string;
    status: "active" | "inactive";
}

type PermissionMap = UserPermissions & {
    canRegisterPatient: boolean;
    canViewPatients: boolean;
    canTransfer: boolean;
};

interface RoleConfig {
    id: string;
    label: string;
    color: string;
    bg: string;
    isSystem: boolean;
    permissions: PermissionMap;
}

const COLOR_PRESETS = [
    { color: "text-[#403294]", bg: "bg-[#EAE6FF]" },
    { color: "text-[#006644]", bg: "bg-[#E3FCEF]" },
    { color: "text-[#0052CC]", bg: "bg-[#DEEBFF]" },
    { color: "text-[#974F0C]", bg: "bg-[#FFF0B3]" },
    { color: "text-[#BF2600]", bg: "bg-[#FFEBE6]" },
    { color: "text-[#172B4D]", bg: "bg-[#F4F5F7]" },
];

const DEFAULT_PERMISSIONS: PermissionMap = {
    canViewPatients: false, canRegisterPatient: false,
    canTransfer: false, canTreatment: false, canBilling: false,
};

const INITIAL_USERS: SystemUser[] = [
    { id: "1", name: "Dr. Sarah Wilson", email: "sarah@vetclinic.com", role: "doctor", status: "active" },
    { id: "2", name: "Dr. Michael Chen", email: "michael@vetclinic.com", role: "doctor", status: "active" },
    { id: "3", name: "Dr. Jennifer Lee", email: "jennifer@vetclinic.com", role: "doctor", status: "active" },
    { id: "4", name: "Anna Reception", email: "anna@vetclinic.com", role: "receptionist", status: "active" },
    { id: "5", name: "Tom Billing", email: "tom@vetclinic.com", role: "billing", status: "active" },
    { id: "6", name: "Admin User", email: "admin@vetclinic.com", role: "admin", status: "active" },
];

const INITIAL_ROLES: RoleConfig[] = [
    {
        id: "admin", label: "Admin", isSystem: true,
        color: "text-[#403294]", bg: "bg-[#EAE6FF]",
        permissions: { canTreatment: true, canBilling: true, canRegisterPatient: true, canViewPatients: true, canTransfer: true },
    },
    {
        id: "doctor", label: "Doctor", isSystem: true,
        color: "text-[#006644]", bg: "bg-[#E3FCEF]",
        permissions: { canTreatment: true, canBilling: false, canRegisterPatient: false, canViewPatients: true, canTransfer: true },
    },
    {
        id: "receptionist", label: "Receptionist", isSystem: true,
        color: "text-[#0052CC]", bg: "bg-[#DEEBFF]",
        permissions: { canTreatment: false, canBilling: false, canRegisterPatient: true, canViewPatients: true, canTransfer: true },
    },
    {
        id: "billing", label: "Billing", isSystem: true,
        color: "text-[#974F0C]", bg: "bg-[#FFF0B3]",
        permissions: { canTreatment: false, canBilling: true, canRegisterPatient: false, canViewPatients: true, canTransfer: true },
    },
];

const PERMISSION_LABELS: { key: keyof PermissionMap; label: string; desc: string }[] = [
    { key: "canViewPatients", label: "View Patients", desc: "Access patient list and profiles" },
    { key: "canRegisterPatient", label: "Register Patient", desc: "Create new patient records" },
    { key: "canTransfer", label: "Transfer", desc: "Transfer patients between departments" },
    { key: "canTreatment", label: "Start Treatment", desc: "Access examination and treatment flow" },
    { key: "canBilling", label: "Billing", desc: "View and process billing details" },
];

const EMPTY_USER = { name: "", email: "", role: "receptionist", status: "active" as const };

export default function UserManagement() {
    const { user: currentUser } = useUser();
    const [activeTab, setActiveTab] = useState<"users" | "roles">("users");
    const [users, setUsers] = useState<SystemUser[]>(INITIAL_USERS);
    const [roles, setRoles] = useState<RoleConfig[]>(INITIAL_ROLES);

    // User CRUD states
    const [showAddUser, setShowAddUser] = useState(false);
    const [newUser, setNewUser] = useState({ ...EMPTY_USER });
    const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
    const [deleteUserId, setDeleteUserId] = useState<string | null>(null);

    // Role CRUD states
    const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
    const [editingLabel, setEditingLabel] = useState("");
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
    const [showAddRole, setShowAddRole] = useState(false);
    const [newRoleLabel, setNewRoleLabel] = useState("");
    const [newRoleColor, setNewRoleColor] = useState(0);
    const [newRolePerms, setNewRolePerms] = useState<PermissionMap>({ ...DEFAULT_PERMISSIONS });

    // ── Access guard ──
    if (currentUser.role !== "admin") {
        return (
            <Layout title="User Management">
                <div className="flex flex-col items-center justify-center h-64 gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#FFEBE6] flex items-center justify-center">
                        <Lock className="w-6 h-6 text-[#DE350B]" />
                    </div>
                    <p className="text-sm font-bold text-[#172B4D]">Access Denied</p>
                    <p className="text-xs text-[#5E6C84]">User Management is only accessible by Admins.</p>
                </div>
            </Layout>
        );
    }

    const getRoleConf = (roleId: string) => roles.find(r => r.id === roleId) ?? roles[0];

    // ── User CRUD ──
    const saveNewUser = () => {
        if (!newUser.name.trim() || !newUser.email.trim()) return;
        setUsers(prev => [...prev, { ...newUser, id: Date.now().toString(), name: newUser.name.trim(), email: newUser.email.trim() }]);
        setNewUser({ ...EMPTY_USER });
        setShowAddUser(false);
    };

    const saveEditUser = () => {
        if (!editingUser || !editingUser.name.trim() || !editingUser.email.trim()) return;
        setUsers(prev => prev.map(u => u.id === editingUser.id ? editingUser : u));
        setEditingUser(null);
    };

    // ── Role CRUD ──
    const togglePermission = (roleId: string, key: keyof PermissionMap) => {
        if (roleId === "admin") return;
        setRoles(prev => prev.map(r =>
            r.id === roleId ? { ...r, permissions: { ...r.permissions, [key]: !r.permissions[key] } } : r
        ));
    };

    const saveLabel = (roleId: string) => {
        if (!editingLabel.trim()) return;
        setRoles(prev => prev.map(r => r.id === roleId ? { ...r, label: editingLabel.trim() } : r));
        setEditingRoleId(null);
    };

    const deleteRole = (roleId: string) => {
        setRoles(prev => prev.filter(r => r.id !== roleId));
        setUsers(prev => prev.map(u => u.role === roleId ? { ...u, role: "receptionist" } : u));
        setDeleteConfirmId(null);
    };

    const addRole = () => {
        if (!newRoleLabel.trim()) return;
        const { color, bg } = COLOR_PRESETS[newRoleColor];
        const newId = newRoleLabel.trim().toLowerCase().replace(/\s+/g, "_") + "_" + Date.now();
        setRoles(prev => [...prev, { id: newId, label: newRoleLabel.trim(), color, bg, isSystem: false, permissions: { ...newRolePerms } }]);
        setNewRoleLabel(""); setNewRolePerms({ ...DEFAULT_PERMISSIONS }); setNewRoleColor(0); setShowAddRole(false);
    };

    return (
        <Layout title="User Management">
            {/* Page header */}
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h2 className="text-sm font-bold text-[#172B4D]">User Management</h2>
                    <p className="text-[11px] text-[#5E6C84] mt-0.5">Manage users, assign roles, and configure permissions</p>
                </div>
                {activeTab === "users" && (
                    <button onClick={() => setShowAddUser(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0052CC] text-white rounded text-xs font-medium hover:bg-[#0747A6] transition-colors">
                        <Plus className="w-3.5 h-3.5" /> Add User
                    </button>
                )}
                {activeTab === "roles" && (
                    <button onClick={() => setShowAddRole(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0052CC] text-white rounded text-xs font-medium hover:bg-[#0747A6] transition-colors">
                        <Plus className="w-3.5 h-3.5" /> Add Role
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-[#DFE1E6] mb-4">
                {[
                    { key: "users", icon: UserCog, label: "Users", badge: users.length },
                    { key: "roles", icon: ShieldCheck, label: "Roles & Permissions", badge: roles.length },
                ].map(tab => (
                    <button key={tab.key} onClick={() => setActiveTab(tab.key as "users" | "roles")}
                        className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border-b-2 transition-colors ${activeTab === tab.key ? "border-[#0052CC] text-[#0052CC]" : "border-transparent text-[#5E6C84] hover:text-[#172B4D]"
                            }`}>
                        <tab.icon className="w-3.5 h-3.5" />
                        {tab.label}
                        <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[#DFE1E6] text-[9px] font-bold text-[#5E6C84]">{tab.badge}</span>
                    </button>
                ))}
            </div>

            {/* ===== USERS TAB ===== */}
            {activeTab === "users" && (
                <div className="space-y-3">

                    {/* Add User Form */}
                    {showAddUser && (
                        <div className="bg-white rounded-lg border-2 border-[#0052CC] overflow-hidden">
                            <div className="px-4 py-3 border-b border-[#DFE1E6] flex items-center justify-between bg-[#F4F5F7]">
                                <p className="text-xs font-bold text-[#172B4D]">New User</p>
                                <button onClick={() => setShowAddUser(false)} className="text-[#5E6C84] hover:text-[#172B4D]"><X className="w-4 h-4" /></button>
                            </div>
                            <div className="px-4 py-4 grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">Full Name <span className="text-red-500">*</span></label>
                                    <input value={newUser.name} onChange={e => setNewUser(p => ({ ...p, name: e.target.value }))}
                                        placeholder="e.g. Dr. Jane Smith"
                                        className="w-full px-2.5 py-1.5 border border-[#DFE1E6] rounded text-xs focus:outline-none focus:border-[#0052CC]" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">Email <span className="text-red-500">*</span></label>
                                    <input value={newUser.email} onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))}
                                        placeholder="e.g. jane@vetclinic.com" type="email"
                                        className="w-full px-2.5 py-1.5 border border-[#DFE1E6] rounded text-xs focus:outline-none focus:border-[#0052CC]" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">Role</label>
                                    <select value={newUser.role} onChange={e => setNewUser(p => ({ ...p, role: e.target.value }))}
                                        className="w-full px-2.5 py-1.5 border border-[#DFE1E6] rounded text-xs focus:outline-none focus:border-[#0052CC]">
                                        {roles.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">Status</label>
                                    <select value={newUser.status} onChange={e => setNewUser(p => ({ ...p, status: e.target.value as "active" | "inactive" }))}
                                        className="w-full px-2.5 py-1.5 border border-[#DFE1E6] rounded text-xs focus:outline-none focus:border-[#0052CC]">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
                                <div className="col-span-2 flex gap-2 pt-1">
                                    <button onClick={saveNewUser} disabled={!newUser.name.trim() || !newUser.email.trim()}
                                        className="flex items-center gap-1 px-3 py-1.5 bg-[#0052CC] text-white rounded text-xs font-semibold hover:bg-[#0747A6] disabled:opacity-40 transition-colors">
                                        <Check className="w-3.5 h-3.5" /> Create User
                                    </button>
                                    <button onClick={() => setShowAddUser(false)}
                                        className="px-3 py-1.5 text-xs text-[#172B4D] bg-[#F4F5F7] rounded hover:bg-[#EBECF0] transition-colors">Cancel</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Edit User Modal */}
                    {editingUser && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B4D]/30 backdrop-blur-sm">
                            <div className="bg-white rounded-xl w-full max-w-sm shadow-2xl overflow-hidden">
                                <div className="px-5 py-4 border-b border-[#DFE1E6] flex items-center justify-between">
                                    <p className="text-sm font-bold text-[#172B4D]">Edit User</p>
                                    <button onClick={() => setEditingUser(null)} className="text-[#5E6C84] hover:text-[#172B4D]"><X className="w-4 h-4" /></button>
                                </div>
                                <div className="px-5 py-4 space-y-3">
                                    <div>
                                        <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">Full Name</label>
                                        <input value={editingUser.name} onChange={e => setEditingUser(p => p && ({ ...p, name: e.target.value }))}
                                            className="w-full px-2.5 py-1.5 border border-[#DFE1E6] rounded text-xs focus:outline-none focus:border-[#0052CC]" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">Email</label>
                                        <input value={editingUser.email} onChange={e => setEditingUser(p => p && ({ ...p, email: e.target.value }))}
                                            className="w-full px-2.5 py-1.5 border border-[#DFE1E6] rounded text-xs focus:outline-none focus:border-[#0052CC]" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">Role</label>
                                        <select value={editingUser.role} onChange={e => setEditingUser(p => p && ({ ...p, role: e.target.value }))}
                                            className="w-full px-2.5 py-1.5 border border-[#DFE1E6] rounded text-xs focus:outline-none focus:border-[#0052CC]">
                                            {roles.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">Status</label>
                                        <select value={editingUser.status} onChange={e => setEditingUser(p => p && ({ ...p, status: e.target.value as "active" | "inactive" }))}
                                            className="w-full px-2.5 py-1.5 border border-[#DFE1E6] rounded text-xs focus:outline-none focus:border-[#0052CC]">
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="px-5 pb-4 flex gap-2">
                                    <button onClick={() => setEditingUser(null)}
                                        className="flex-1 py-2 text-[#172B4D] bg-[#F4F5F7] rounded-lg hover:bg-[#EBECF0] text-xs font-semibold transition-colors">Cancel</button>
                                    <button onClick={saveEditUser}
                                        className="flex-[2] py-2 bg-[#0052CC] text-white rounded-lg hover:bg-[#0747A6] text-xs font-semibold transition-colors">Save Changes</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Delete User Confirm */}
                    {deleteUserId && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B4D]/30 backdrop-blur-sm">
                            <div className="bg-white rounded-xl w-full max-w-xs shadow-2xl p-5">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-8 h-8 rounded-full bg-[#FFEBE6] flex items-center justify-center">
                                        <AlertTriangle className="w-4 h-4 text-[#DE350B]" />
                                    </div>
                                    <p className="text-sm font-bold text-[#172B4D]">Delete User?</p>
                                </div>
                                <p className="text-xs text-[#5E6C84] mb-4">This action cannot be undone. The user will lose all access.</p>
                                <div className="flex gap-2">
                                    <button onClick={() => setDeleteUserId(null)}
                                        className="flex-1 py-2 text-[#172B4D] bg-[#F4F5F7] rounded-lg text-xs font-semibold hover:bg-[#EBECF0] transition-colors">Cancel</button>
                                    <button onClick={() => { setUsers(prev => prev.filter(u => u.id !== deleteUserId)); setDeleteUserId(null); }}
                                        className="flex-[2] py-2 bg-[#DE350B] text-white rounded-lg text-xs font-semibold hover:bg-[#BF2600] transition-colors">Delete</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Users Table */}
                    <div className="bg-white rounded border border-[#DFE1E6] overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-[#F4F5F7] border-b border-[#DFE1E6]">
                                    {["Name", "Email", "Role", "Status", "Actions"].map(h => (
                                        <th key={h} className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => {
                                    const rc = getRoleConf(user.role);
                                    return (
                                        <tr key={user.id} className="border-b border-[#DFE1E6] hover:bg-[#F4F5F7] transition-colors">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-7 h-7 rounded-full bg-[#DEEBFF] flex items-center justify-center text-[10px] font-bold text-[#0052CC] flex-shrink-0">
                                                        {user.name.split(" ").map((n: string) => n[0]).slice(0, 2).join("")}
                                                    </div>
                                                    <span className="text-[11px] font-medium text-[#172B4D]">{user.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-[11px] text-[#5E6C84]">{user.email}</td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${rc.bg} ${rc.color}`}>
                                                    {rc.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${user.status === "active" ? "bg-[#E3FCEF] text-[#006644]" : "bg-[#FFEBE6] text-[#BF2600]"
                                                    }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${user.status === "active" ? "bg-[#006644]" : "bg-[#BF2600]"}`} />
                                                    {user.status === "active" ? "Active" : "Inactive"}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1">
                                                    <button onClick={() => setEditingUser({ ...user })}
                                                        className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#DEEBFF] text-[#5E6C84] hover:text-[#0052CC] transition-colors">
                                                        <Pencil className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button onClick={() => setDeleteUserId(user.id)}
                                                        className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#FFEBE6] text-[#5E6C84] hover:text-[#DE350B] transition-colors">
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        <div className="px-4 py-2 bg-[#F4F5F7] border-t border-[#DFE1E6]">
                            <p className="text-[10px] text-[#5E6C84]">{users.length} users total</p>
                        </div>
                    </div>
                </div>
            )}

            {/* ===== ROLES TAB ===== */}
            {activeTab === "roles" && (
                <div className="space-y-3">
                    {/* Add Role Form */}
                    {showAddRole && (
                        <div className="bg-white rounded-lg border-2 border-[#0052CC] overflow-hidden">
                            <div className="px-4 py-3 border-b border-[#DFE1E6] flex items-center justify-between bg-[#F4F5F7]">
                                <p className="text-xs font-bold text-[#172B4D]">New Role</p>
                                <button onClick={() => setShowAddRole(false)} className="text-[#5E6C84] hover:text-[#172B4D]"><X className="w-4 h-4" /></button>
                            </div>
                            <div className="px-4 py-4 space-y-3">
                                <div>
                                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">Role Name</label>
                                    <input type="text" value={newRoleLabel} onChange={e => setNewRoleLabel(e.target.value)}
                                        placeholder="e.g. Lab Technician"
                                        className="w-full max-w-xs px-2.5 py-1.5 border border-[#DFE1E6] rounded text-xs focus:outline-none focus:border-[#0052CC]" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-1.5">Color</label>
                                    <div className="flex gap-2">
                                        {COLOR_PRESETS.map((preset, i) => (
                                            <button key={i} onClick={() => setNewRoleColor(i)}
                                                className={`w-7 h-7 rounded-full ${preset.bg} border-2 transition-all ${newRoleColor === i ? "border-[#0052CC] scale-110" : "border-transparent"}`} />
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-1.5">Permissions</label>
                                    <div className="space-y-1.5">
                                        {PERMISSION_LABELS.map(perm => (
                                            <label key={perm.key} className="flex items-center gap-2 cursor-pointer">
                                                <input type="checkbox" checked={newRolePerms[perm.key]}
                                                    onChange={() => setNewRolePerms(prev => ({ ...prev, [perm.key]: !prev[perm.key] }))}
                                                    className="w-3.5 h-3.5 text-[#0052CC] rounded" />
                                                <span className="text-[11px] text-[#172B4D] font-medium">{perm.label}</span>
                                                <span className="text-[10px] text-[#5E6C84]">— {perm.desc}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex gap-2 pt-1">
                                    <button onClick={addRole} disabled={!newRoleLabel.trim()}
                                        className="flex items-center gap-1 px-3 py-1.5 bg-[#0052CC] text-white rounded text-xs font-semibold hover:bg-[#0747A6] disabled:opacity-40 transition-colors">
                                        <Check className="w-3.5 h-3.5" /> Create Role
                                    </button>
                                    <button onClick={() => setShowAddRole(false)}
                                        className="px-3 py-1.5 text-xs text-[#172B4D] bg-[#F4F5F7] rounded hover:bg-[#EBECF0] transition-colors">Cancel</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Role Cards */}
                    {roles.map(roleConf => (
                        <div key={roleConf.id} className="bg-white rounded border border-[#DFE1E6] overflow-hidden">
                            <div className="px-4 py-3 border-b border-[#DFE1E6] flex items-center justify-between">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                    {editingRoleId === roleConf.id ? (
                                        <div className="flex items-center gap-1.5">
                                            <input autoFocus value={editingLabel} onChange={e => setEditingLabel(e.target.value)}
                                                onKeyDown={e => { if (e.key === "Enter") saveLabel(roleConf.id); if (e.key === "Escape") setEditingRoleId(null); }}
                                                className="text-xs border border-[#0052CC] rounded px-2 py-0.5 focus:outline-none w-36" />
                                            <button onClick={() => saveLabel(roleConf.id)}
                                                className="w-5 h-5 flex items-center justify-center text-[#006644] hover:bg-[#E3FCEF] rounded"><Check className="w-3.5 h-3.5" /></button>
                                            <button onClick={() => setEditingRoleId(null)}
                                                className="w-5 h-5 flex items-center justify-center text-[#5E6C84] hover:bg-[#F4F5F7] rounded"><X className="w-3.5 h-3.5" /></button>
                                        </div>
                                    ) : (
                                        <>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${roleConf.bg} ${roleConf.color}`}>{roleConf.label}</span>
                                            <span className="text-[10px] text-[#5E6C84]">{users.filter(u => u.role === roleConf.id).length} users</span>
                                            {roleConf.id === "admin" && <span className="text-[9px] text-[#5E6C84] bg-[#F4F5F7] px-1.5 py-0.5 rounded">full access · locked</span>}
                                            {roleConf.isSystem && roleConf.id !== "admin" && <span className="text-[9px] text-[#5E6C84] bg-[#F4F5F7] px-1.5 py-0.5 rounded">system</span>}
                                        </>
                                    )}
                                </div>
                                {editingRoleId !== roleConf.id && (
                                    <div className="flex items-center gap-1">
                                        <button onClick={() => { setEditingRoleId(roleConf.id); setEditingLabel(roleConf.label); }}
                                            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#DEEBFF] text-[#5E6C84] hover:text-[#0052CC] transition-colors">
                                            <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                        {!roleConf.isSystem && (
                                            deleteConfirmId === roleConf.id ? (
                                                <div className="flex items-center gap-1 bg-[#FFEBE6] rounded px-2 py-0.5">
                                                    <AlertTriangle className="w-3 h-3 text-[#DE350B]" />
                                                    <span className="text-[10px] text-[#DE350B] font-medium">Delete?</span>
                                                    <button onClick={() => deleteRole(roleConf.id)}
                                                        className="ml-1 px-1.5 py-0.5 bg-[#DE350B] text-white rounded text-[10px] font-semibold">Yes</button>
                                                    <button onClick={() => setDeleteConfirmId(null)}
                                                        className="px-1.5 py-0.5 bg-white border border-[#DFE1E6] rounded text-[10px]">No</button>
                                                </div>
                                            ) : (
                                                <button onClick={() => setDeleteConfirmId(roleConf.id)}
                                                    className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#FFEBE6] text-[#5E6C84] hover:text-[#DE350B] transition-colors">
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className="divide-y divide-[#DFE1E6]">
                                {PERMISSION_LABELS.map(perm => {
                                    const enabled = roleConf.permissions[perm.key];
                                    const locked = roleConf.id === "admin";
                                    return (
                                        <div key={perm.key} className="flex items-center justify-between px-4 py-2.5">
                                            <div>
                                                <p className="text-[11px] font-semibold text-[#172B4D]">{perm.label}</p>
                                                <p className="text-[10px] text-[#5E6C84]">{perm.desc}</p>
                                            </div>
                                            <button disabled={locked} onClick={() => togglePermission(roleConf.id, perm.key)}
                                                className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${enabled ? "bg-[#0052CC]" : "bg-[#C1C7D0]"} ${locked ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}>
                                                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${enabled ? "translate-x-5" : "translate-x-0.5"}`} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                    <p className="text-[10px] text-[#5E6C84] text-center pb-2">System roles cannot be deleted · Changes apply immediately</p>
                </div>
            )}
        </Layout>
    );
}
