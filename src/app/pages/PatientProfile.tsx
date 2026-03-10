import { Layout } from "../components/Layout";
import { useParams, useNavigate } from "react-router";
import {
  ArrowLeft,
  Calendar,
  PawPrint,
  Phone,
  User,
  Plus,
  FileText,
  Clock,
  PlayCircle,
  CheckCircle,
  Edit2,
  X,
  Save,
  Shield,
  Heart,
  Activity,
  ChevronRight,
  Trash2,
  Package,
  ShoppingCart,
  Battery,
  Moon,
  Truck,
  MapPin,
  CheckCircle2,
  CreditCard
} from "lucide-react";
import { getPatient, getPatientVisits, addVisit, updatePatient, confirmPayment, Patient, Visit } from "../data/store";
import { useState, useEffect, useRef } from "react";

export default function PatientProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showNewVisitForm, setShowNewVisitForm] = useState(false);
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showReorderModal, setShowReorderModal] = useState(false);
  const [reorderVisit, setReorderVisit] = useState<Visit | null>(null);
  const [editForm, setEditForm] = useState<any>(null);

  // Helpers for Edit Modal
  const [breedSearch, setBreedSearch] = useState("");
  const [showBreedDropdown, setShowBreedDropdown] = useState(false);
  const breedContainerRef = useRef<HTMLDivElement>(null);
  const [diseaseSearch, setDiseaseSearch] = useState("");
  const [showDiseaseDropdown, setShowDiseaseDropdown] = useState(false);
  const diseaseContainerRef = useRef<HTMLDivElement>(null);
  const [ageInputMode, setAgeInputMode] = useState<"age" | "birthDate">("age");
  const [activeScoreMethod, setActiveScoreMethod] = useState<"Visual" | "Assessment">("Visual");

  const patient = id ? getPatient(id) : undefined;
  const visits = id ? getPatientVisits(id) : [];

  useEffect(() => {
    if (patient) {
      setEditForm({
        ...patient,
        assessmentAnswers: patient.assessmentAnswers || [],
        diseaseHistory: patient.diseaseHistory || []
      });
      setBreedSearch(patient.breed || "");
      setActiveScoreMethod(patient.assessmentActiveScore !== undefined ? "Assessment" : "Visual");
      // Calculate months if birthDate exists
      if (patient.birthDate) {
        const bDate = new Date(patient.birthDate);
        const today = new Date();
        let m = today.getMonth() - bDate.getMonth();
        if (today.getDate() < bDate.getDate()) m--;
        if (m < 0) m += 12;
        setEditForm((prev: any) => ({ ...prev, ageMonths: m }));
        setAgeInputMode("birthDate");
      }
    }
  }, [patient]);

  const dogBreeds = [
    "Golden Retriever", "Labrador Retriever", "Poodle", "French Bulldog",
    "Beagle", "Pug", "Siberian Husky", "Chihuahua", "Pomeranian", "Shih Tzu"
  ];
  const catBreeds = [
    "Persian", "Scottish Fold", "Siamese", "Maine Coon", "British Shorthair",
    "Ragdoll", "Sphynx", "Bengal", "American Shorthair"
  ];

  const filteredBreeds = (editForm?.species === "Dog" ? dogBreeds : editForm?.species === "Cat" ? catBreeds : ["Other"])
    .filter(b => b.toLowerCase().includes(breedSearch.toLowerCase()));

  const commonDiseases = [
    "Parvovirus", "Rabies", "Heartworm", "Feline Leukemia (FeLV)",
    "Kennel Cough", "Lyme Disease", "Feline Immunodeficiency Virus (FIV)",
    "Distemper", "Diabetes", "Kidney Disease"
  ];

  const filteredDiseases = commonDiseases
    .filter(d => d.toLowerCase().includes(diseaseSearch.toLowerCase()) && !editForm?.diseaseHistory?.includes(d));

  const handleUpdatePatient = () => {
    if (patient && editForm) {
      // Clean up temp fields like ageMonths
      const { ageMonths, ...finalData } = editForm;
      updatePatient(patient.id, finalData);
      setShowEditModal(false);
    }
  };

  const handleReorderConfirm = (days: number, deliveryMethod: "pickup" | "delivery", items: any[]) => {
    if (!reorderVisit || !patient) return; // Ensure patient is not null

    const newVisit: Visit = {
      id: `v-ro-${Date.now()}`,
      patientId: patient.id,
      date: new Date().toISOString().split('T')[0],
      checkInTime: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      status: "billed",
      department: "Billing",
      visitType: "reorder",
      deliveryMethod,
      chiefComplaint: "มาสั่งอาหาร",
      assignedDoctor: reorderVisit.assignedDoctor,
      billingPaid: false,
      billingAmount: items.reduce((sum, item) => sum + (item.pricePerUnit * item.amount), 0)
    };

    addVisit(newVisit);
    // Assuming there's a way to trigger a re-fetch or update of visits state
    // For now, we'll just close the modal. In a real app, you might re-fetch visits.
    // setVisits(getPatientVisits(patient.id)); // This would require `visits` to be a state variable with a setter.
    setShowReorderModal(false);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === "birthDate") {
      const bDate = new Date(value);
      const today = new Date();
      let calculatedAge = today.getFullYear() - bDate.getFullYear();
      let m = today.getMonth() - bDate.getMonth();
      if (today.getDate() < bDate.getDate()) m--;
      if (m < 0) { calculatedAge--; m += 12; }
      setEditForm((prev: any) => ({
        ...prev,
        birthDate: value,
        age: calculatedAge >= 0 ? calculatedAge : 0,
        ageMonths: m >= 0 ? m : 0
      }));
      return;
    }

    if (name === "age" || name === "ageMonths") {
      const newAge = name === "age" ? parseInt(value) || 0 : editForm.age;
      const newMonths = name === "ageMonths" ? parseInt(value) || 0 : editForm.ageMonths;
      const today = new Date();
      const bDate = new Date(today.getFullYear() - newAge, today.getMonth() - newMonths, today.getDate());
      const calcBirthDate = bDate.toISOString().split("T")[0];
      setEditForm((prev: any) => ({
        ...prev,
        [name]: parseInt(value) || 0,
        birthDate: calcBirthDate
      }));
      return;
    }

    setEditForm((prev: any) => ({ ...prev, [name]: value }));
  };

  const addDisease = (d: string) => {
    if (d && !editForm.diseaseHistory?.includes(d)) {
      setEditForm((prev: any) => ({
        ...prev,
        diseaseHistory: [...(prev.diseaseHistory || []), d]
      }));
      setDiseaseSearch("");
      setShowDiseaseDropdown(false);
    }
  };

  const removeDisease = (d: string) => {
    setEditForm((prev: any) => ({
      ...prev,
      diseaseHistory: prev.diseaseHistory.filter((item: string) => item !== d)
    }));
  };

  if (!patient) {
    return (
      <Layout title="Not Found">
        <div className="text-center py-12">
          <p className="text-[#5E6C84]">Patient not found</p>
          <button
            onClick={() => navigate("/patients")}
            className="mt-4 text-[#0052CC] hover:text-[#0747A6]"
          >
            Back to patients list
          </button>
        </div>
      </Layout>
    );
  }

  const handleCreateVisit = () => {
    if (!chiefComplaint.trim()) {
      alert("Please enter chief complaint");
      return;
    }

    const now = new Date();
    const newVisit = {
      id: `v${Date.now()}`,
      patientId: patient.id,
      date: now.toISOString(),
      checkInTime: now.toTimeString().split(' ')[0],
      status: "waiting" as const,
      department: "Medical Records" as const, // Force all newly created visits to start here
      chiefComplaint,
    };

    addVisit(newVisit);
    setShowNewVisitForm(false);
    setChiefComplaint("");
    navigate(`/patients/${patient.id}/treatment/${newVisit.id}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "waiting":
        return "bg-[#FFF0B3] text-[#172B4D] border-[#FFC400]";
      case "in-progress":
        return "bg-[#DEEBFF] text-[#0747A6] border-[#0052CC]";
      case "completed":
        return "bg-[#E3FCEF] text-[#006644] border-[#00875A]";
      default:
        return "bg-[#F4F5F7] text-[#172B4D] border-[#DFE1E6]";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "waiting":
        return "Waiting";
      case "in-progress":
        return "In Progress";
      case "completed":
        return "Completed";
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "waiting":
        return <Clock className="w-3 h-3" />;
      case "in-progress":
        return <PlayCircle className="w-3 h-3" />;
      case "completed":
        return <CheckCircle className="w-3 h-3" />;
      default:
        return null;
    }
  };

  return (
    <Layout title={`Patient: ${patient.name}`}>
      <button
        onClick={() => navigate("/patients")}
        className="mb-3 text-[#5E6C84] hover:text-[#172B4D] flex items-center gap-1.5 transition-colors font-medium text-xs"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Patient Info Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded border border-[#DFE1E6] p-4 sticky top-4">
            <div className="flex justify-center -mt-8 mb-3">
              <div className="w-16 h-16 bg-[#0052CC] border-2 border-white rounded-full flex items-center justify-center shadow-sm">
                <span className="text-white font-semibold text-2xl">
                  {patient.name.charAt(0)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 mb-0.5">
              <h2 className="text-base font-semibold text-[#172B4D]">
                {patient.name}
              </h2>
              <button
                onClick={() => setShowEditModal(true)}
                className="p-1 text-[#5E6C84] hover:text-[#0052CC] hover:bg-[#F4F5F7] rounded transition-colors"
                title="Edit Patient"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-center text-[#5E6C84] font-medium text-xs mb-4">
              {patient.species} • {patient.breed}
            </p>

            <div className="space-y-1.5 mb-4">
              <div className="flex justify-between py-1.5 border-b border-[#F4F5F7]">
                <span className="text-[#5E6C84] text-[10px]">Age</span>
                <span className="text-[#172B4D] font-medium text-[10px]">{patient.age} years</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F4F5F7]">
                <span className="text-[#5E6C84] text-[10px]">Weight</span>
                <span className="text-[#172B4D] font-medium text-[10px]">
                  {patient.weight} kg
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F4F5F7]">
                <span className="text-[#5E6C84] text-[10px]">Registered</span>
                <span className="text-[#172B4D] font-medium text-[10px]">
                  {new Date(patient.registeredDate).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DFE1E6] space-y-1.5 mb-4">
              <div className="flex items-center gap-2 text-[#172B4D]">
                <User className="w-3.5 h-3.5 text-[#5E6C84]" />
                <span className="font-medium text-[10px]">{patient.ownerName}</span>
              </div>
              <div className="flex items-center gap-2 text-[#172B4D]">
                <Phone className="w-3.5 h-3.5 text-[#5E6C84]" />
                <span className="font-medium text-[10px]">{patient.ownerPhone}</span>
              </div>
            </div>

            <button
              onClick={() => setShowNewVisitForm(true)}
              className="w-full bg-[#0052CC] text-white px-3 py-2 rounded hover:bg-[#0747A6] transition-colors flex items-center justify-center gap-1.5 font-medium text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Start New Visit
            </button>
          </div>
        </div>

        {/* Visit History */}
        <div className="lg:col-span-2">
          {/* New Visit Form */}
          {showNewVisitForm && (
            <div className="bg-[#DEEBFF] border border-[#0052CC] rounded p-3 mb-3">
              <h3 className="font-semibold text-[#172B4D] text-xs mb-2">
                Start New Visit
              </h3>
              <div className="space-y-2">
                <div>
                  <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                    Chief Complaint
                  </label>
                  <textarea
                    value={chiefComplaint}
                    onChange={(e) => setChiefComplaint(e.target.value)}
                    rows={3}
                    className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                    placeholder="e.g. Loss of appetite, weight loss, annual checkup"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowNewVisitForm(false)}
                    className="flex-1 px-2.5 py-1.5 border border-[#DFE1E6] text-[#172B4D] bg-white rounded hover:bg-[#F4F5F7] transition-colors font-medium text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateVisit}
                    className="flex-1 px-2.5 py-1.5 bg-[#0052CC] text-white rounded hover:bg-[#0747A6] transition-colors font-medium text-xs"
                  >
                    Start Treatment
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded border border-[#DFE1E6] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#DFE1E6] bg-white">
              <h3 className="font-semibold text-[#172B4D] text-xs">Treatment History</h3>
              <p className="text-[10px] text-[#5E6C84] mt-0.5">All visits and treatments</p>
            </div>

            <div className="divide-y divide-[#F4F5F7]">
              {visits.length === 0 ? (
                <div className="px-4 py-12 text-center">
                  <div className="w-10 h-10 bg-[#F4F5F7] rounded-full flex items-center justify-center mx-auto mb-2">
                    <FileText className="w-5 h-5 text-[#5E6C84]" />
                  </div>
                  <p className="text-[#172B4D] font-medium text-xs mb-0.5">No treatment history</p>
                  <p className="text-[10px] text-[#5E6C84]">Click "Start New Visit" to begin</p>
                </div>
              ) : (
                (() => {
                  const sortedVisits = [...visits].sort(
                    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
                  );
                  return sortedVisits.map((visit, idx) => (
                    <div
                      key={visit.id}
                      className="px-4 py-3 hover:bg-[#F4F5F7] transition-colors cursor-pointer group relative"
                      onClick={() => navigate(`/patients/${patient.id}/treatment/${visit.id}`)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-[#F4F5F7] rounded flex items-center justify-center group-hover:bg-white transition-colors">
                            <Calendar className="w-3.5 h-3.5 text-[#5E6C84]" />
                          </div>
                          <div>
                            <p className="font-medium text-[#172B4D] text-xs">
                              {visit.visitType === 'reorder' ? 'มาสั่งอาหาร (Ordered Food)' : new Date(visit.date).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </p>
                            <p className="text-[10px] text-[#5E6C84]">
                              {new Date(visit.date).toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-medium border ${getStatusColor(
                            visit.status
                          )}`}
                        >
                          {getStatusIcon(visit.status)}
                          {getStatusText(visit.status)}
                        </span>
                      </div>

                      <div className="ml-9 flex items-center gap-3 mt-2">
                        {(visit.status === "waiting" || visit.status === "closed") && (
                          <button className="text-[10px] text-[#0052CC] font-bold group-hover:underline flex items-center gap-1">
                            {visit.status === "waiting" ? "Continue Treatment" : "View Details"}
                            <ChevronRight className="w-2.5 h-2.5" />
                          </button>
                        )}

                        {visit.status === 'closed' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setReorderVisit(visit);
                              setShowReorderModal(true);
                            }}
                            className="flex items-center gap-1.5 px-3 py-1 bg-[#DEEBFF] text-[#0052CC] rounded text-[10px] font-bold hover:bg-[#B3D4FF] transition-colors border border-[#0052CC]/20"
                          >
                            <ShoppingCart className="w-3 h-3" />
                            Reorder Food
                          </button>
                        )}

                        {visit.status === 'billed' && !visit.billingPaid && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm("Confirm customer payment? This will generate a factory order.")) {
                                confirmPayment(visit.id);
                                navigate('/orders');
                              }
                            }}
                            className="flex items-center gap-1.5 px-3 py-1 bg-[#E3FCEF] text-[#006644] rounded text-[10px] font-bold hover:bg-[#B3F5D4] transition-colors border border-[#00875A]/20"
                          >
                            <CreditCard className="w-3 h-3" />
                            Confirm Payment
                          </button>
                        )}
                      </div>
                    </div>
                  ));
                })()
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Edit Patient Modal */}
      {showEditModal && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-[#DFE1E6]">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-[#DEEBFF] rounded text-[#0052CC]">
                  <PawPrint className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#172B4D]">Comprehensive Patient Update</h3>
                  <p className="text-[10px] text-[#5E6C84]">Update clinical profile and ownership records</p>
                </div>
              </div>
              <button onClick={() => setShowEditModal(false)} className="text-[#5E6C84] hover:text-[#172B4D] p-1.5 hover:bg-[#F4F5F7] rounded-full transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-8">
              {/* Section 1: Patient Discovery */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#F4F5F7] pb-2">
                  <Shield className="w-3.5 h-3.5 text-[#0052CC]" />
                  <h4 className="text-[10px] font-bold text-[#7A869A] uppercase tracking-wider">Patient Identification</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-[10px] font-bold text-[#42526E] mb-1">Hospital Number (HN)</label>
                    <input type="text" name="hn" value={editForm.hn} onChange={handleEditChange} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs focus:ring-1 focus:ring-[#0052CC] outline-none bg-[#F4F5F7]" />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-[10px] font-bold text-[#42526E] mb-1">Patient Name</label>
                    <input type="text" name="name" value={editForm.name} onChange={handleEditChange} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs focus:ring-1 focus:ring-[#0052CC] outline-none" />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-[10px] font-bold text-[#42526E] mb-1">Species</label>
                    <select name="species" value={editForm.species} onChange={handleEditChange} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs outline-none">
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Breed & Biological */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#F4F5F7] pb-2">
                  <Heart className="w-3.5 h-3.5 text-[#DE350B]" />
                  <h4 className="text-[10px] font-bold text-[#7A869A] uppercase tracking-wider">Breed & Biological Details</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-[#42526E] mb-2">Breed Classification</label>
                    <div className="flex gap-4">
                      {["Mixed breed", "Purebred"].map((type) => (
                        <label key={type} className="flex items-center gap-2 text-xs cursor-pointer">
                          <input type="radio" checked={editForm.breedType === type} onChange={() => setEditForm((p: any) => ({ ...p, breedType: type, breed: "" }))} className="text-[#0052CC]" />
                          {type}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-[#42526E] mb-1">Specific Breed</label>
                    {editForm.breedType === "Mixed breed" ? (
                      <input type="text" name="breed" value={editForm.breed} onChange={handleEditChange} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs outline-none" placeholder="e.g. Mixed with Husky" />
                    ) : (
                      <div className="relative" ref={breedContainerRef}>
                        <input type="text" value={breedSearch} onChange={(e) => { setBreedSearch(e.target.value); setEditForm((p: any) => ({ ...p, breed: e.target.value })); setShowBreedDropdown(true); }} onFocus={() => setShowBreedDropdown(true)} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs outline-none" placeholder="Search breed..." />
                        {showBreedDropdown && filteredBreeds.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-white border border-[#DFE1E6] rounded shadow-lg max-h-40 overflow-y-auto">
                            {filteredBreeds.map(b => (
                              <div key={b} onClick={() => { setEditForm((p: any) => ({ ...p, breed: b })); setBreedSearch(b); setShowBreedDropdown(false); }} className="px-3 py-2 text-xs hover:bg-[#F4F5F7] cursor-pointer">{b}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-[#42526E] mb-1">Gender</label>
                    <select name="gender" value={editForm.gender} onChange={handleEditChange} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs outline-none">
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#42526E] mb-1">Neuter Status</label>
                    <select name="neutered" value={editForm.neutered} onChange={handleEditChange} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs outline-none">
                      <option value="Intact">Intact</option>
                      <option value="Neutered">Neutered</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 3: Vital Stats & Age */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#F4F5F7] pb-2">
                  <Calendar className="w-3.5 h-3.5 text-[#FF8B00]" />
                  <h4 className="text-[10px] font-bold text-[#7A869A] uppercase tracking-wider">Vitals & Aging</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <div className="flex gap-4 mb-2">
                      <label className="flex items-center gap-2 text-[10px] font-bold cursor-pointer">
                        <input type="radio" checked={ageInputMode === "age"} onChange={() => setAgeInputMode("age")} /> AGE INPUT
                      </label>
                      <label className="flex items-center gap-2 text-[10px] font-bold cursor-pointer">
                        <input type="radio" checked={ageInputMode === "birthDate"} onChange={() => setAgeInputMode("birthDate")} /> BIRTH DATE
                      </label>
                    </div>
                    {ageInputMode === "age" ? (
                      <div className="flex gap-2">
                        <input type="number" name="age" value={editForm.age} onChange={handleEditChange} className="flex-1 px-3 py-2 border border-[#DFE1E6] rounded text-xs" placeholder="Years" />
                        <input type="number" name="ageMonths" value={editForm.ageMonths} onChange={handleEditChange} className="flex-1 px-3 py-2 border border-[#DFE1E6] rounded text-xs" placeholder="Months" />
                      </div>
                    ) : (
                      <input type="date" name="birthDate" value={editForm.birthDate} onChange={handleEditChange} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs" />
                    )}
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#42526E] mb-1">Weight (kg)</label>
                    <input type="number" step="0.1" name="weight" value={editForm.weight} onChange={handleEditChange} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#42526E] mb-1">Housing</label>
                    <select name="housing" value={editForm.housing} onChange={handleEditChange} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs outline-none">
                      <option value="Indoor">Indoor</option>
                      <option value="Outdoor">Outdoor</option>
                      <option value="Indoor & Outdoor">Indoor & Outdoor</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 4: Owner Details */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#F4F5F7] pb-2">
                  <User className="w-3.5 h-3.5 text-[#5E6C84]" />
                  <h4 className="text-[10px] font-bold text-[#7A869A] uppercase tracking-wider">Contact & Ownership</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-[#42526E] mb-1">Owner Full Name</label>
                    <input type="text" name="ownerName" value={editForm.ownerName} onChange={handleEditChange} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#42526E] mb-1">Phone</label>
                    <input type="text" name="ownerPhone" value={editForm.ownerPhone} onChange={handleEditChange} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#42526E] mb-1">Email</label>
                    <input type="email" name="ownerEmail" value={editForm.ownerEmail || ""} onChange={handleEditChange} className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-xs outline-none" />
                  </div>
                </div>
              </div>

              {/* Section 5: Health & Diseases */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#F4F5F7] pb-2">
                  <Activity className="w-3.5 h-3.5 text-[#00875A]" />
                  <h4 className="text-[10px] font-bold text-[#7A869A] uppercase tracking-wider">Health Status & History</h4>
                </div>
                <div className="space-y-3">
                  <div className="flex gap-4">
                    {["Healthy", "Disease History"].map(s => (
                      <label key={s} className="flex items-center gap-2 text-xs cursor-pointer">
                        <input type="radio" checked={editForm.healthStatus === s} onChange={() => setEditForm((p: any) => ({ ...p, healthStatus: s, diseaseHistory: s === "Healthy" ? [] : p.diseaseHistory }))} />
                        {s}
                      </label>
                    ))}
                  </div>

                  {editForm.healthStatus === "Disease History" && (
                    <div className="space-y-3">
                      <div className="relative" ref={diseaseContainerRef}>
                        <div className="flex gap-2">
                          <input type="text" value={diseaseSearch} onChange={(e) => { setDiseaseSearch(e.target.value); setShowDiseaseDropdown(true); }} className="flex-1 px-3 py-2 border border-[#DFE1E6] rounded text-xs outline-none" placeholder="Search disease..." />
                          <button onClick={() => addDisease(diseaseSearch)} className="px-3 py-2 bg-[#F4F5F7] text-[#172B4D] rounded text-xs font-bold hover:bg-[#EBECF0]">Add</button>
                        </div>
                        {showDiseaseDropdown && filteredDiseases.length > 0 && (
                          <div className="absolute z-60 w-full mt-1 bg-white border border-[#DFE1E6] rounded shadow-lg max-h-40 overflow-y-auto">
                            {filteredDiseases.map(d => (
                              <div key={d} onClick={() => addDisease(d)} className="px-3 py-2 text-xs hover:bg-[#F4F5F7] cursor-pointer">{d}</div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {editForm.diseaseHistory?.map((d: string) => (
                          <span key={d} className="flex items-center gap-1.5 px-2 py-1 bg-[#DEEBFF] text-[#0052CC] rounded-[4px] text-[10px] font-bold group">
                            {d}
                            <X onClick={() => removeDisease(d)} className="w-3 h-3 cursor-pointer opacity-50 group-hover:opacity-100" />
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Section 6: Active Score */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#F4F5F7] pb-2">
                  <Activity className="w-3.5 h-3.5 text-[#0052CC]" />
                  <h4 className="text-[10px] font-bold text-[#7A869A] uppercase tracking-wider">Active Score Profile</h4>
                </div>
                <div className="space-y-4">
                  <div className="flex bg-[#F4F5F7] p-1 rounded w-max">
                    <button onClick={() => setActiveScoreMethod("Visual")} className={`px-4 py-1 text-[10px] font-bold rounded ${activeScoreMethod === "Visual" ? "bg-white text-[#172B4D] shadow-sm" : "text-[#5E6C84]"}`}>VISUAL SCORE</button>
                    <button onClick={() => setActiveScoreMethod("Assessment")} className={`px-4 py-1 text-[10px] font-bold rounded ${activeScoreMethod === "Assessment" ? "bg-white text-[#172B4D] shadow-sm" : "text-[#5E6C84]"}`}>ASSESSMENT</button>
                  </div>

                  {activeScoreMethod === "Visual" ? (
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { val: 10, label: "Very Active", icon: Activity, color: "#00875A" },
                        { val: 5, label: "Moderately Active", icon: Battery, color: "#FF8B00" },
                        { val: 0, label: "Not Very Active", icon: Moon, color: "#42526E" }
                      ].map(item => (
                        <button key={item.val} onClick={() => setEditForm((p: any) => ({ ...p, visualActiveScore: item.val, assessmentActiveScore: undefined }))} className={`flex flex-col items-center justify-center p-3 border rounded transition-all ${editForm.visualActiveScore === item.val ? "border-[#0052CC] bg-[#DEEBFF] scale-[1.02]" : "border-[#DFE1E6] bg-white hover:bg-[#F4F5F7]"}`}>
                          <item.icon className="w-5 h-5 mb-1" style={{ color: editForm.visualActiveScore === item.val ? "#0052CC" : item.color }} />
                          <span className="text-[10px] font-bold">{item.label}</span>
                          <span className="text-[8px] opacity-70">({item.val} pts)</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 bg-[#F4F5F7] rounded border border-[#DFE1E6] space-y-4">
                      <p className="text-[10px] font-bold text-[#42526E]">DAILY EXERCISE DURATION</p>
                      <div className="space-y-2">
                        {[
                          { label: "< 30 minutes", val: 2 },
                          { label: "0.5 - 1 hour", val: 5 },
                          { label: "1 - 2 hours", val: 8 },
                          { label: "2 - 3 hours", val: 9 },
                          { label: "> 3 hours", val: 10 }
                        ].map(opt => (
                          <label key={opt.val} className="flex items-center gap-3 p-2.5 bg-white border border-[#DFE1E6] rounded cursor-pointer hover:border-[#0052CC] transition-colors">
                            <input type="radio" checked={editForm.assessmentAnswers?.[0] === opt.val} onChange={() => setEditForm((p: any) => ({ ...p, assessmentAnswers: [opt.val], assessmentActiveScore: opt.val, visualActiveScore: undefined }))} className="text-[#0052CC]" />
                            <span className="text-xs font-medium text-[#172B4D]">{opt.label}</span>
                          </label>
                        ))}
                      </div>
                      {editForm.assessmentActiveScore !== undefined && (
                        <div className="flex justify-end items-center gap-2 pt-2 border-t border-[#DFE1E6]">
                          <span className="text-[10px] font-bold text-[#5E6C84]">RESULT:</span>
                          <span className="px-2 py-0.5 bg-[#E3FCEF] text-[#006644] text-[10px] font-bold rounded border border-[#006644]/20">{editForm.assessmentActiveScore} / 10</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#DFE1E6] bg-[#FAFBFC] rounded-b-lg flex gap-3">
              <button onClick={() => setShowEditModal(false)} className="px-6 py-2 border border-[#DFE1E6] text-[#42526E] rounded font-bold text-xs hover:bg-[#EBECF0]">Cancel</button>
              <button onClick={handleUpdatePatient} className="flex-1 px-6 py-2 bg-[#0052CC] text-white rounded font-bold text-xs hover:bg-[#0747A6] flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98]">
                <Save className="w-3.5 h-3.5" />
                Commit Comprehensive Changes
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Reorder Modal */}
      {showReorderModal && reorderVisit && (
        <ReorderModal
          visit={reorderVisit}
          onClose={() => setShowReorderModal(false)}
          onConfirm={handleReorderConfirm}
        />
      )}
    </Layout>
  );
}

function ReorderModal({ visit, onClose, onConfirm }: { visit: Visit; onClose: () => void; onConfirm: (days: number, method: "pickup" | "delivery", items: any[]) => void }) {
  const [days, setDays] = useState(30);
  const [method, setMethod] = useState<"pickup" | "delivery">("pickup");

  // Mock items from previous visit formulas
  const previousFormulas = (visit.treatment?.selectedFormulas as any[]) || [];

  // If no formulas found in treatment, check direct ingredients (legacy or simple)
  const baseItems = previousFormulas.length > 0
    ? previousFormulas.map((f: any) => ({
      id: f.recipeId,
      name: f.recipeId.toUpperCase(), // In real app, this would be a lookup
      gramsPerDay: f.gramsPerDay || 0,
      pricePerUnit: 0.5 // Mock: 0.5 THB per gram
    }))
    : [{ id: 'standard', name: 'Standard Mix', gramsPerDay: 250, pricePerUnit: 0.5 }];

  const calculatedItems = baseItems.map((item: any) => ({
    ...item,
    amount: item.gramsPerDay * days
  }));

  const totalCost = calculatedItems.reduce((sum: number, item: any) => sum + (item.pricePerUnit * item.amount), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg flex flex-col animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-[#DFE1E6]">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#EAE6FF] rounded text-[#403294]">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#172B4D]">Reorder Food</h3>
              <p className="text-[10px] text-[#5E6C84]">Quick reorder based on previous prescription</p>
            </div>
          </div>
          <button onClick={onClose} className="text-[#5E6C84] hover:text-[#172B4D] p-1.5 hover:bg-[#F4F5F7] rounded-full transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Items Summary */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-[#7A869A] uppercase tracking-wider">Formula Summary</h4>
            <div className="bg-[#FAFBFC] rounded border border-[#DFE1E6] divide-y divide-[#DFE1E6]">
              {calculatedItems.map((item: any) => (
                <div key={item.id} className="p-3 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-semibold text-[#172B4D]">{item.name}</p>
                    <p className="text-[10px] text-[#5E6C84]">{item.gramsPerDay} g / day</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-[#172B4D]">{item.amount.toLocaleString()} g</p>
                    <p className="text-[10px] text-[#5E6C84]">{(item.pricePerUnit * item.amount).toLocaleString()} THB</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Configuration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-[#42526E] mb-1.5">REORDER DURATION (DAYS)</label>
              <div className="relative">
                <Clock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[#5E6C84]" />
                <input
                  type="number"
                  value={days}
                  onChange={(e) => setDays(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full pl-8 pr-3 py-2 border border-[#DFE1E6] rounded text-xs focus:ring-1 focus:ring-[#0052CC] outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-[#42526E] mb-1.5">RECEIVE METHOD</label>
              <div className="flex bg-[#F4F5F7] p-1 rounded">
                <button
                  onClick={() => setMethod("pickup")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1 text-[10px] font-bold rounded transition-all ${method === "pickup" ? "bg-white text-[#0052CC] shadow-sm" : "text-[#5E6C84]"}`}
                >
                  <MapPin className="w-3 h-3" />
                  PICKUP
                </button>
                <button
                  onClick={() => setMethod("delivery")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1 text-[10px] font-bold rounded transition-all ${method === "delivery" ? "bg-white text-[#0052CC] shadow-sm" : "text-[#5E6C84]"}`}
                >
                  <Truck className="w-3 h-3" />
                  DELIVERY
                </button>
              </div>
            </div>
          </div>

          {/* Total */}
          <div className="bg-[#E3FCEF] p-4 rounded-lg border border-[#006644]/20 flex justify-between items-center">
            <div>
              <p className="text-[10px] font-bold text-[#006644] uppercase">Estimated Total</p>
              <p className="text-xl font-bold text-[#006644]">{totalCost.toLocaleString()} <span className="text-xs font-medium">THB</span></p>
            </div>
            <div className="p-3 bg-white/50 rounded-full">
              <Package className="w-6 h-6 text-[#006644]" />
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-[#DFE1E6] bg-[#FAFBFC] rounded-b-lg flex gap-3">
          <button onClick={onClose} className="px-6 py-2 border border-[#DFE1E6] text-[#42526E] rounded font-bold text-xs hover:bg-[#EBECF0]">Cancel</button>
          <button
            onClick={() => onConfirm(days, method, calculatedItems)}
            className="flex-1 px-6 py-2 bg-[#0052CC] text-white rounded font-bold text-xs hover:bg-[#0747A6] flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Confirm Order & Bill
          </button>
        </div>
      </div>
    </div>
  );
}
