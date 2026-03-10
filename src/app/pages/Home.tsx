import { Layout } from "../components/Layout";
import { useNavigate } from "react-router";
import {
  Calendar,
  Clock,
  Activity,
  Users as UsersIcon,
  AlertCircle,
  PlayCircle,
  Filter,
  ArrowRight,
  DollarSign,
  CheckCircle2,
  Archive,
  Weight,
  Send,
  X as XIcon,
  Printer,
  Banknote,
  CreditCard,
  ArrowLeftRight,
  Stethoscope,
  Receipt,
} from "lucide-react";
import { useUser } from "../context/UserContext";
import { patients, getTodayVisits, getPatient, updateVisit, visits } from "../data/store";
import { useState, useEffect } from "react";

export default function Home() {
  const { user } = useUser();
  const navigate = useNavigate();
  const todayVisits = getTodayVisits();
  const waitingVisits = todayVisits.filter((v) => v.status === "waiting");
  const inProgressVisits = todayVisits.filter((v) => v.status === "in-progress");
  const completedVisits = todayVisits.filter((v) => v.status === "completed" || v.status === "billed");

  // Get user settings from Layout
  const userSettings = (window as any).userSettings || { hospital: "all", department: "all" };

  // Filter states - Initialize with user's work location
  const [dateFilter, setDateFilter] = useState<string>("today");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [hospitalFilter, setHospitalFilter] = useState<string>(userSettings.hospital);
  const [departmentFilter, setDepartmentFilter] = useState<string>(userSettings.department);

  // Listen for user settings changes
  useEffect(() => {
    const handleSettingsChange = (e: any) => {
      setHospitalFilter(e.detail.hospital);
      setDepartmentFilter(e.detail.department);
    };

    window.addEventListener('userSettingsChanged', handleSettingsChange);
    return () => window.removeEventListener('userSettingsChanged', handleSettingsChange);
  }, []);

  // Transfer modal
  const [transferModal, setTransferModal] = useState<{
    visible: boolean;
    visit: any;
    options: Array<{ label: string; value: string; action: string; description?: string; variant?: string }>;
  }>({ visible: false, visit: null, options: [] });

  // Billing modal
  const [billingModal, setBillingModal] = useState<{
    visible: boolean;
    visit: any;
    amountInput: string;
  }>({ visible: false, visit: null, amountInput: "" });

  // Get unique values for filters
  const hospitals = Array.from(new Set(visits.map((v) => v.hospital).filter(Boolean)));
  const departments = ["Medical Records", "Examination Room 1", "Examination Room 2", "Billing"];

  // Apply filters
  const filteredVisits = todayVisits.filter((visit) => {
    if (statusFilter !== "all" && visit.status !== statusFilter) return false;
    if (hospitalFilter !== "all" && visit.hospital !== hospitalFilter) return false;
    if (departmentFilter !== "all" && visit.department !== departmentFilter)
      return false;
    // Date filter logic can be extended here
    return true;
  });



  // Handle transfer action
  const handleTransferAction = (action: string, visit: any, value?: string) => {
    switch (action) {
      case "send-to-med":
        updateVisit(visit.id, { department: "Medical Records", status: "waiting" });
        break;
      case "send-to-exam-1":
        updateVisit(visit.id, { department: "Examination Room 1", status: "waiting" });
        break;
      case "send-to-exam-2":
        updateVisit(visit.id, { department: "Examination Room 2", status: "waiting" });
        break;
      case "start-treatment":
        navigate(`/patients/${visit.patientId}/treatment/${visit.id}`);
        break;
      case "send-to-billing":
        updateVisit(visit.id, { department: "Billing", status: "completed" });
        break;
      case "remove-from-system":
        updateVisit(visit.id, { status: "closed" });
        break;
    }
    setTransferModal({ visible: false, visit: null, options: [] });
  };

  // Set billing amount
  const handleSetBilling = () => {
    if (!billingModal.amountInput || parseFloat(billingModal.amountInput) <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    updateVisit(billingModal.visit.id, {
      billingAmount: parseFloat(billingModal.amountInput),
      billingPaid: false,
    });

    setBillingModal({
      ...billingModal,
      visit: { ...billingModal.visit, billingAmount: parseFloat(billingModal.amountInput), billingPaid: false }
    });
  };

  const handlePayment = (method: string) => {
    updateVisit(billingModal.visit.id, {
      billingPaid: true,
      status: "closed",
    });

    // In a real app, this is where you'd save `method` to the database
    setBillingModal({ visible: false, visit: null, amountInput: "" });
  };

  // Open transfer modal with appropriate options
  const openTransferModal = (visit: any) => {
    let options: Array<{ label: string; value: string; action: string; description?: string; variant?: string }> = [];

    const allDepts = [
      { id: "Medical Records", action: "send-to-med" },
      { id: "Examination Room 1", action: "send-to-exam-1" },
      { id: "Examination Room 2", action: "send-to-exam-2" },
      { id: "Billing", action: "send-to-billing" },
    ];

    // Build the transfer list excluding the current department
    const transferOptions = allDepts
      .filter((d) => d.id !== visit.department)
      .map((d) => ({
        label: `Transfer to ${d.id}`,
        value: d.id,
        action: d.action,
        description: `Send patient to ${d.id}`,
      }));

    if (visit.department === "Medical Records") {
      options = [
        ...transferOptions,
        {
          label: "Remove from System",
          value: "remove",
          action: "remove-from-system",
          description: "Close visit and remove patient",
          variant: "danger",
        },
      ];
    } else if (visit.department === "Examination Room 1" || visit.department === "Examination Room 2") {
      options = [
        ...transferOptions,
      ];
    } else if (visit.department === "Billing") {
      options = [
        ...transferOptions,
        {
          label: "Remove from System",
          value: "remove",
          action: "remove-from-system",
          description: "Close visit and remove patient",
          variant: "danger",
        },
      ];
    }

    setTransferModal({ visible: true, visit, options });
  };

  const getActionButton = (visit: any) => {
    if (visit.status === "closed") return null;

    return (
      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        {/* Transfer — ทุก role เห็น */}
        <button
          onClick={() => openTransferModal(visit)}
          className="w-8 h-8 flex items-center justify-center text-[#5E6C84] hover:text-[#0052CC] hover:bg-[#DEEBFF] rounded-full transition-colors"
          title="Transfer"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        {/* Start Treatment — เฉพาะ permission ตรวจรักษา (canTreatment) */}
        {user?.permissions?.canTreatment && (
          <button
            onClick={() => navigate(`/patients/${visit.patientId}/treatment/${visit.id}`)}
            className="w-8 h-8 flex items-center justify-center text-[#00875A] hover:text-[#006644] hover:bg-[#E3FCEF] rounded-full transition-colors"
            title="Start Treatment"
          >
            <Stethoscope className="w-4 h-4" />
          </button>
        )}

        {/* Billing — เฉพาะ permission เก็บเงิน (canBilling) */}
        {user?.permissions?.canBilling && (
          <button
            onClick={() => setBillingModal({ visible: true, visit, amountInput: visit.billingAmount?.toString() || "" })}
            className="w-8 h-8 flex items-center justify-center text-[#974F0C] hover:text-[#FF991F] hover:bg-[#FFF0B3] rounded-full transition-colors"
            title="Billing Details"
          >
            <Receipt className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  };

  return (
    <Layout title="Dashboard">
      {/* Stats Cards - Compact */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <div className="bg-white rounded border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-medium text-[#5E6C84] mb-0.5 uppercase">
                Today's Queue
              </p>
              <p className="text-xl font-semibold text-[#172B4D]">
                {todayVisits.length}
              </p>
            </div>
            <div className="w-8 h-8 bg-[#DEEBFF] rounded flex items-center justify-center">
              <Calendar className="w-4 h-4 text-[#0052CC]" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-medium text-[#5E6C84] mb-0.5 uppercase">
                Waiting
              </p>
              <p className="text-xl font-semibold text-[#FF991F]">
                {waitingVisits.length}
              </p>
            </div>
            <div className="w-8 h-8 bg-[#FFF0B3] rounded flex items-center justify-center">
              <Clock className="w-4 h-4 text-[#FF991F]" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-medium text-[#5E6C84] mb-0.5 uppercase">
                In Progress
              </p>
              <p className="text-xl font-semibold text-[#0052CC]">
                {inProgressVisits.length}
              </p>
            </div>
            <div className="w-8 h-8 bg-[#DEEBFF] rounded flex items-center justify-center">
              <Activity className="w-4 h-4 text-[#0052CC]" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-medium text-[#5E6C84] mb-0.5 uppercase">
                Total Patients
              </p>
              <p className="text-xl font-semibold text-[#172B4D]">{patients.length}</p>
            </div>
            <div className="w-8 h-8 bg-[#E3FCEF] rounded flex items-center justify-center">
              <UsersIcon className="w-4 h-4 text-[#00875A]" />
            </div>
          </div>
        </div>
      </div>

      {/* Queue Table - Hospital Style */}
      <div className="bg-white rounded border border-[#DFE1E6] overflow-hidden">
        {/* Header with Filters */}
        <div className="px-4 py-3 border-b border-[#DFE1E6] bg-white">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-semibold text-[#172B4D] text-sm">Patient Queue</h3>
              <p className="text-[10px] text-[#5E6C84] mt-0.5">
                Manage patient visits across all departments
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[#5E6C84]" />
              <span className="text-[10px] font-medium text-[#5E6C84]">Filter:</span>
            </div>

            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-2 py-1 text-[10px] border border-[#DFE1E6] rounded bg-white hover:bg-[#F4F5F7] transition-colors"
            >
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="this-week">This Week</option>
              <option value="this-month">This Month</option>
              <option value="all">All Time</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2 py-1 text-[10px] border border-[#DFE1E6] rounded bg-white hover:bg-[#F4F5F7] transition-colors"
            >
              <option value="all">All Status</option>
              <option value="waiting">Waiting</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="billed">Billed</option>
            </select>

            <select
              value={hospitalFilter}
              onChange={(e) => setHospitalFilter(e.target.value)}
              className="px-2 py-1 text-[10px] border border-[#DFE1E6] rounded bg-white hover:bg-[#F4F5F7] transition-colors"
            >
              <option value="all">All Hospitals</option>
              {hospitals.map((hospital) => (
                <option key={hospital} value={hospital}>
                  {hospital}
                </option>
              ))}
            </select>

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="px-2 py-1 text-[10px] border border-[#DFE1E6] rounded bg-white hover:bg-[#F4F5F7] transition-colors"
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <button
              onClick={() => {
                setDateFilter("today");
                setStatusFilter("all");
                setHospitalFilter("all");
                setDepartmentFilter("all");
              }}
              className="px-2 py-1 text-[10px] text-[#0052CC] hover:bg-[#DEEBFF] rounded transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#DFE1E6]">
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  No
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Check-in Time
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  HN
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Patient Name
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Weight (kg)
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Assigned Doctor
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Department
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Billing
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredVisits.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center">
                    <div className="w-10 h-10 bg-[#F4F5F7] rounded-full flex items-center justify-center mx-auto mb-2">
                      <AlertCircle className="w-5 h-5 text-[#5E6C84]" />
                    </div>
                    <p className="text-[#172B4D] font-medium text-xs">
                      No patients found
                    </p>
                    <p className="text-[10px] text-[#5E6C84] mt-0.5">
                      Try adjusting your filters
                    </p>
                  </td>
                </tr>
              ) : (
                filteredVisits.map((visit, index) => {
                  const patient = getPatient(visit.patientId);
                  if (!patient) return null;

                  return (
                    <tr
                      key={visit.id}
                      className="border-b border-[#DFE1E6] hover:bg-[#F4F5F7] transition-colors"
                    >
                      <td className="px-4 py-3 text-[11px] text-[#172B4D]">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 text-[11px] text-[#172B4D]">
                          <Clock className="w-3 h-3 text-[#5E6C84]" />
                          {visit.checkInTime}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[11px] font-medium text-[#0052CC]">
                          {patient.hn}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <p className="text-[11px] font-medium text-[#172B4D]">
                              {patient.name}
                            </p>
                            <span className="text-[9px] text-[#5E6C84]">
                              ({patient.species})
                            </span>
                          </div>
                          <p className="text-[9px] text-[#5E6C84]">
                            {patient.gender} • {patient.age}{" "}
                            {patient.age === 1 ? "year" : "years"} old
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Weight className="w-3 h-3 text-[#5E6C84]" />
                          <span className="text-[11px] text-[#172B4D]">
                            {visit.weight ? `${visit.weight} kg` : "-"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-[#172B4D]">
                        {visit.assignedDoctor || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex px-2 py-1 bg-[#DEEBFF] text-[#0052CC] rounded text-[10px] font-medium">
                          {visit.department || "N/A"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {visit.billingAmount ? (
                          <div>
                            <p className="text-[11px] font-medium text-[#172B4D]">
                              ฿{visit.billingAmount.toLocaleString()}
                            </p>
                            <p className={`text-[9px] ${visit.billingPaid ? "text-[#00875A]" : "text-[#FF5630]"}`}>
                              {visit.billingPaid ? "Paid" : "Unpaid"}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[10px] text-[#5E6C84]">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {visit.status !== "closed" && getActionButton(visit)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-4 py-2 border-t border-[#DFE1E6] bg-[#F4F5F7]">
          <p className="text-[10px] text-[#5E6C84]">
            Showing {filteredVisits.length} of {todayVisits.length} patients
          </p>
        </div>
      </div>

      {/* Transfer Modal */}
      {transferModal.visible && transferModal.visit && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setTransferModal({ visible: false, visit: null, options: [] })}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 border border-[#DFE1E6]" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-3 border-b border-[#DFE1E6]">
              <h3 className="font-semibold text-[#172B4D] text-sm">Transfer Patient</h3>
              <p className="text-[10px] text-[#5E6C84] mt-0.5">
                Current Location: <span className="font-medium text-[#172B4D]">{transferModal.visit.department}</span>
              </p>
              <p className="text-[10px] text-[#5E6C84] mt-0.5">
                Select destination or action for{" "}
                {getPatient(transferModal.visit.patientId)?.name}
              </p>
            </div>
            <div className="p-4 space-y-2">
              {transferModal.options.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleTransferAction(option.action, transferModal.visit, option.value)}
                  className={`w-full flex items-center justify-between px-4 py-3 border rounded transition-colors group ${option.variant === "danger"
                    ? "border-[#FF5630] hover:bg-[#FFEBE6] hover:border-[#FF5630]"
                    : option.variant === "primary"
                      ? "border-[#0052CC] hover:bg-[#DEEBFF] hover:border-[#0052CC]"
                      : "border-[#DFE1E6] hover:bg-[#F4F5F7] hover:border-[#DFE1E6]"
                    }`}
                >
                  <div className="text-left">
                    <p className={`text-[11px] font-medium ${option.variant === "danger"
                      ? "text-[#FF5630]"
                      : option.variant === "primary"
                        ? "text-[#0052CC]"
                        : "text-[#172B4D] group-hover:text-[#0052CC]"
                      }`}>
                      {option.label}
                    </p>
                    {option.description && (
                      <p className="text-[9px] text-[#5E6C84] mt-0.5">
                        {option.description}
                      </p>
                    )}
                  </div>
                  <ArrowRight className={`w-4 h-4 ${option.variant === "danger"
                    ? "text-[#FF5630]"
                    : option.variant === "primary"
                      ? "text-[#0052CC]"
                      : "text-[#5E6C84] group-hover:text-[#0052CC]"
                    }`} />
                </button>
              ))}
            </div>
            <div className="px-4 py-3 border-t border-[#DFE1E6] flex justify-end">
              <button
                onClick={() => setTransferModal({ visible: false, visit: null, options: [] })}
                className="px-3 py-1.5 text-[10px] text-[#172B4D] hover:bg-[#F4F5F7] rounded transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Billing Modal */}
      {billingModal.visible && billingModal.visit && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setBillingModal({ visible: false, visit: null, amountInput: "" })}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 border border-[#DFE1E6]" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-3 border-b border-[#DFE1E6]">
              <h3 className="font-semibold text-[#172B4D] text-sm">
                Billing & Payment
              </h3>
              <p className="text-[10px] text-[#5E6C84] mt-0.5">
                Patient: <span className="font-medium text-[#172B4D]">{getPatient(billingModal.visit.patientId)?.name}</span>
              </p>
            </div>

            <div className="p-4">
              {/* If no billing amount has been set yet */}
              {!billingModal.visit.billingAmount || billingModal.visit.billingAmount === 0 ? (
                <div>
                  <label className="block text-[11px] font-medium text-[#172B4D] mb-2">
                    Set Total Amount (฿)
                  </label>
                  <input
                    type="number"
                    value={billingModal.amountInput}
                    onChange={(e) =>
                      setBillingModal({ ...billingModal, amountInput: e.target.value })
                    }
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-[11px] focus:outline-none focus:border-[#0052CC]"
                  />
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      onClick={() => setBillingModal({ visible: false, visit: null, amountInput: "" })}
                      className="px-3 py-1.5 text-[10px] text-[#172B4D] hover:bg-[#F4F5F7] rounded transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSetBilling}
                      className="px-3 py-1.5 bg-[#0052CC] text-white rounded hover:bg-[#0747A6] transition-colors text-[10px] font-medium"
                    >
                      Save Bill
                    </button>
                  </div>
                </div>
              ) : (
                /* Payment Options */
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-[#F4F5F7] rounded border border-[#DFE1E6]">
                    <div>
                      <p className="text-[10px] text-[#5E6C84]">Total Due</p>
                      <p className="text-xl font-semibold text-[#172B4D]">
                        ฿{billingModal.visit.billingAmount.toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => alert("Printing receipt...")}
                      className="flex items-center gap-1 px-3 py-1.5 bg-white border border-[#DFE1E6] text-[#172B4D] rounded hover:bg-[#EBECF0] transition-colors text-[10px] font-medium"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#5E6C84]" />
                      Print Receipt
                    </button>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-[#172B4D] mb-2">Select Payment Method</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handlePayment("Cash")}
                        className="flex flex-col items-center justify-center p-4 border border-[#DFE1E6] rounded hover:border-[#0052CC] hover:bg-[#DEEBFF] transition-colors group"
                      >
                        <Banknote className="w-6 h-6 text-[#5E6C84] group-hover:text-[#0052CC] mb-2" />
                        <span className="text-[11px] font-medium text-[#172B4D] group-hover:text-[#0052CC]">Cash</span>
                      </button>

                      <button
                        onClick={() => handlePayment("Transfer")}
                        className="flex flex-col items-center justify-center p-4 border border-[#DFE1E6] rounded hover:border-[#0052CC] hover:bg-[#DEEBFF] transition-colors group"
                      >
                        <CreditCard className="w-6 h-6 text-[#5E6C84] group-hover:text-[#0052CC] mb-2" />
                        <span className="text-[11px] font-medium text-[#172B4D] group-hover:text-[#0052CC]">Transfer</span>
                      </button>
                    </div>
                    <p className="text-[9px] text-[#5E6C84] mt-2 text-center">
                      *Selecting a payment method will automatically mark the bill as paid, close the visit, and remove the patient from the queue.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {billingModal.visit.billingAmount > 0 && (
              <div className="px-4 py-3 border-t border-[#DFE1E6] flex justify-end">
                <button
                  onClick={() => setBillingModal({ visible: false, visit: null, amountInput: "" })}
                  className="px-3 py-1.5 text-[10px] text-[#172B4D] hover:bg-[#F4F5F7] rounded transition-colors"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}