import { Layout } from "../components/Layout";
import { useNavigate } from "react-router";
import { ArrowLeft, Save, Activity, Battery, Moon, Plus, X, CalendarPlus } from "lucide-react";
import { useState, useRef } from "react";
import { addPatient, patients, Patient, addVisit, Visit } from "../data/store";

// Add helper to generate HN
const generateHN = () => {
  const lastPatient = patients[patients.length - 1];
  if (!lastPatient || !lastPatient.hn) return "HN001239";
  const numText = lastPatient.hn.substring(2);
  const nextNum = parseInt(numText) + 1;
  return `HN${nextNum.toString().padStart(6, "0")}`;
};
export default function RegisterPatient() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    hn: "", // Optional, auto-generated if empty
    name: "",
    birthDate: "", // Added for Birthday or Age logic
    age: "",
    ageMonths: "",
    weight: "",
    species: "Dog",
    breedType: "Mixed breed" as "Mixed breed" | "Purebred", // Mixed or Purebred
    breed: "",
    gender: "Female" as "Male" | "Female",
    neutered: "Intact" as "Intact" | "Neutered",
    housing: "Indoor" as "Indoor" | "Outdoor" | "Indoor & Outdoor",

    // Owner Info
    ownerType: "New" as "New" | "Existing", // Track tab state
    ownerFirstName: "",
    ownerLastName: "",
    ownerPhone: "",
    ownerEmail: "",
    existingOwnerSearch: "", // For search input

    // Health Status
    healthStatus: "Healthy" as "Healthy" | "Disease History",
    diseaseHistory: [] as string[],

    // Active Score
    activeScoreMethod: "Visual" as "Visual" | "Assessment",
    visualActiveScore: undefined as number | undefined,
    assessmentAnswers: [] as number[],
  });

  const [ageInputMode, setAgeInputMode] = useState<"age" | "birthDate">("age");

  const [breedSearch, setBreedSearch] = useState("");
  const [showBreedDropdown, setShowBreedDropdown] = useState(false);
  const breedContainerRef = useRef<HTMLDivElement>(null);

  const dogBreeds = [
    "Golden Retriever", "Labrador Retriever", "Poodle", "French Bulldog",
    "Beagle", "Pug", "Siberian Husky", "Chihuahua", "Pomeranian", "Shih Tzu"
  ];
  const catBreeds = [
    "Persian", "Scottish Fold", "Siamese", "Maine Coon", "British Shorthair",
    "Ragdoll", "Sphynx", "Bengal", "American Shorthair"
  ];

  const filteredBreeds = (formData.species === "Dog" ? dogBreeds : formData.species === "Cat" ? catBreeds : ["Other"])
    .filter(b => b.toLowerCase().includes(breedSearch.toLowerCase()));

  const [diseaseSearch, setDiseaseSearch] = useState("");
  const [showDiseaseDropdown, setShowDiseaseDropdown] = useState(false);
  const diseaseContainerRef = useRef<HTMLDivElement>(null);

  const commonDiseases = [
    "Parvovirus", "Rabies", "Heartworm", "Feline Leukemia (FeLV)",
    "Kennel Cough", "Lyme Disease", "Feline Immunodeficiency Virus (FIV)",
    "Distemper", "Diabetes", "Kidney Disease"
  ];

  const filteredDiseases = commonDiseases
    .filter(d => d.toLowerCase().includes(diseaseSearch.toLowerCase()) && !formData.diseaseHistory.includes(d));

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [visitData, setVisitData] = useState({
    weight: "",
    assignedDoctor: "",
    chiefComplaint: "General Visit",
  });

  const formRef = useRef<HTMLFormElement>(null);

  const handleActionClick = (action: "save" | "visit") => {
    if (formRef.current && formRef.current.reportValidity()) {
      if (action === "save") {
        setShowSaveModal(true);
      } else {
        setVisitData(prev => ({ ...prev, weight: formData.weight }));
        setShowVisitModal(true);
      }
    }
  };

  const processPatientData = (): Patient => {

    const hn = formData.hn.trim() || generateHN();
    // Default age based on birthDate or age input (will implement later properly)
    const ageVal = formData.age ? parseFloat(formData.age) : 0;

    const ownerName = formData.ownerType === "New"
      ? `${formData.ownerFirstName.trim()} ${formData.ownerLastName.trim()}`
      : formData.existingOwnerSearch; // Assuming we use search text for now

    // Auto-generate phone if not provided for existing owner flow simplification
    const ownerPhone = formData.ownerType === "New" ? formData.ownerPhone : "Existing Phone";

    const newPatient: Patient = {
      id: Date.now().toString(),
      hn,
      name: formData.name,
      birthDate: formData.birthDate,
      age: ageVal,
      weight: parseFloat(formData.weight),
      species: formData.species,
      breedType: formData.breedType,
      breed: formData.breed,
      gender: formData.gender,
      neutered: formData.neutered,
      housing: formData.housing,
      ownerName: ownerName,
      ownerPhone: ownerPhone,
      ownerEmail: formData.ownerEmail,
      veterinarian: "Unassigned", // Default
      healthStatus: formData.healthStatus,
      diseaseHistory: formData.healthStatus === "Disease History" ? formData.diseaseHistory : undefined,
      visualActiveScore: formData.activeScoreMethod === "Visual" ? formData.visualActiveScore : undefined,
      registeredDate: new Date().toISOString().split("T")[0],
      assessmentActiveScore: formData.activeScoreMethod === "Assessment" ? (assessmentScore !== null ? assessmentScore : undefined) : undefined,
    };
    return newPatient;
  };

  const handleFinalSave = () => {
    const newPatient = processPatientData();
    addPatient(newPatient);
    setShowSaveModal(false);
    navigate(`/patients/${newPatient.id}`);
  };

  const handleSaveAndVisit = () => {
    const newPatient = processPatientData();
    addPatient(newPatient);

    const checkInTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

    const newVisit: Visit = {
      id: "v" + Date.now().toString(),
      patientId: newPatient.id,
      date: new Date().toISOString(),
      checkInTime: checkInTime,
      weight: parseFloat(visitData.weight) || newPatient.weight,
      assignedDoctor: visitData.assignedDoctor,
      status: "waiting",
      chiefComplaint: visitData.chiefComplaint,
      hospital: "VetClinic Main",
      department: "Medical Records",
    };

    addVisit(newVisit);
    setShowVisitModal(false);
    navigate(`/`);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    // Age or BirthDate logic calculation
    if (name === "birthDate") {
      const bDate = new Date(value);
      const today = new Date();
      let calculatedAge = today.getFullYear() - bDate.getFullYear();
      let m = today.getMonth() - bDate.getMonth();

      if (today.getDate() < bDate.getDate()) {
        m--;
      }

      if (m < 0) {
        calculatedAge--;
        m += 12;
      }
      if (calculatedAge < 0) {
        calculatedAge = 0;
        m = 0;
      }

      setFormData(prev => ({
        ...prev,
        [name]: value,
        age: calculatedAge >= 0 ? calculatedAge.toString() : "",
        ageMonths: m >= 0 ? m.toString() : ""
      }));
      return;
    }

    if (name === "age" || name === "ageMonths") {
      setFormData(prev => {
        const newAge = name === "age" ? value : prev.age;
        const newMonths = name === "ageMonths" ? value : prev.ageMonths;

        const ageNum = parseInt(newAge || "0");
        const monthsNum = parseInt(newMonths || "0");

        const today = new Date();
        const birthDate = new Date(today.getFullYear() - ageNum, today.getMonth() - monthsNum, today.getDate());

        const calcBirthDate = `${birthDate.getFullYear()}-${String(birthDate.getMonth() + 1).padStart(2, '0')}-${String(birthDate.getDate()).padStart(2, '0')}`;

        return {
          ...prev,
          [name]: value,
          birthDate: calcBirthDate
        };
      });
      return;
    }

    // Handle multiple select for disease history or tags
    if (name === "healthStatus" && value === "Healthy") {
      setFormData(prev => ({ ...prev, healthStatus: "Healthy", diseaseHistory: [] }));
      return;
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const [newDisease, setNewDisease] = useState("");
  const addDisease = (diseaseToAdd: string = diseaseSearch) => {
    if (diseaseToAdd.trim() && !formData.diseaseHistory.includes(diseaseToAdd.trim())) {
      setFormData(prev => ({
        ...prev,
        diseaseHistory: [...prev.diseaseHistory, diseaseToAdd.trim()]
      }));
      setDiseaseSearch("");
      setShowDiseaseDropdown(false);
    }
  };

  const removeDisease = (disease: string) => {
    setFormData(prev => ({
      ...prev,
      diseaseHistory: prev.diseaseHistory.filter(d => d !== disease)
    }));
  };

  const calculateAssessmentScore = () => {
    // Basic calculation for the single question for now
    if (formData.assessmentAnswers.length === 0) return null;
    return formData.assessmentAnswers[0];
  };

  const assessmentScore = calculateAssessmentScore();

  return (
    <Layout title="Register New Patient">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => navigate("/patients")}
          className="mb-3 text-[#5E6C84] hover:text-[#172B4D] flex items-center gap-1.5 transition-colors font-medium text-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>

        <div className="bg-white rounded border border-[#DFE1E6] overflow-hidden">
          <div className="px-4 py-2.5 bg-white border-b border-[#DFE1E6]">
            <h3 className="text-xs font-semibold text-[#172B4D]">Patient Registration</h3>
            <p className="text-[10px] text-[#5E6C84] mt-0.5">Enter patient and owner information</p>
          </div>

          <form ref={formRef} className="p-4 space-y-4" onSubmit={(e) => e.preventDefault()}>
            {/* Pet Information */}
            <div>
              <div className="flex items-center gap-1.5 mb-3">
                <div className="w-0.5 h-4 bg-[#0052CC] rounded-full"></div>
                <h3 className="text-xs font-semibold text-[#172B4D]">Patient Information</h3>
              </div>
              <div className="space-y-4">
                {/* Row 1: Hospital Number (HN), Patient Name */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                      Hospital Number (HN)
                    </label>
                    <input
                      type="text"
                      name="hn"
                      value={formData.hn}
                      onChange={handleChange}
                      className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                      placeholder="Leave empty to auto-generate"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                      Patient Name <span className="text-[#DE350B]">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                      placeholder="e.g. Momo, Buddy"
                    />
                  </div>
                </div>

                {/* Card 2: Breed & Characteristics */}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                      Species <span className="text-[#DE350B]">*</span>
                    </label>
                    <select
                      name="species"
                      value={formData.species}
                      onChange={handleChange}
                      required
                      className="w-1/2 px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                    >
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-2">
                      Sex <span className="text-[#DE350B]">*</span>
                    </label>
                    <div className="flex gap-4 mt-1">
                      <label className="flex items-center gap-1.5 text-xs text-[#172B4D] font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          value="Male"
                          checked={formData.gender === "Male"}
                          onChange={handleChange}
                          className="text-[#0052CC] focus:ring-[#0052CC] w-3.5 h-3.5"
                        />
                        Male
                      </label>
                      <label className="flex items-center gap-1.5 text-xs text-[#172B4D] font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          value="Female"
                          checked={formData.gender === "Female"}
                          onChange={handleChange}
                          className="text-[#0052CC] focus:ring-[#0052CC] w-3.5 h-3.5"
                        />
                        Female
                      </label>
                    </div>
                  </div>

                </div>

                {/* Row 3: Breed Type and Breed Input/Autocomplete */}
                <div>
                  <label className="block text-[10px] font-semibold text-[#172B4D] mb-2">
                    Breed <span className="text-[#DE350B]">*</span>
                  </label>
                  <div className="flex gap-4 mb-3">
                    <label className="flex items-center gap-1.5 text-xs text-[#172B4D] font-medium cursor-pointer">
                      <input
                        type="radio"
                        name="breedType"
                        value="Mixed breed"
                        checked={formData.breedType === "Mixed breed"}
                        onChange={(e) => setFormData({ ...formData, breedType: "Mixed breed" as const, breed: "" })}
                        className="text-[#0052CC] focus:ring-[#0052CC] w-3.5 h-3.5"
                      />
                      Mixed Breed
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-[#172B4D] font-medium cursor-pointer">
                      <input
                        type="radio"
                        name="breedType"
                        value="Purebred"
                        checked={formData.breedType === "Purebred"}
                        onChange={(e) => setFormData({ ...formData, breedType: "Purebred" as const, breed: "" })}
                        className="text-[#0052CC] focus:ring-[#0052CC] w-3.5 h-3.5"
                      />
                      Purebred
                    </label>
                  </div>
                  {formData.breedType === "Mixed breed" ? (
                    <input
                      type="text"
                      name="breed"
                      value={formData.breed}
                      onChange={handleChange}
                      className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                      placeholder="Optional: Mixed with..."
                    />
                  ) : (
                    <div className="relative" ref={breedContainerRef}>
                      <input
                        type="text"
                        value={breedSearch || formData.breed}
                        onChange={(e) => {
                          setBreedSearch(e.target.value);
                          setFormData(prev => ({ ...prev, breed: e.target.value }));
                          setShowBreedDropdown(true);
                        }}
                        onFocus={() => setShowBreedDropdown(true)}
                        onBlur={() => setTimeout(() => setShowBreedDropdown(false), 200)}
                        required
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                        placeholder="Search breed..."
                        autoComplete="off"
                      />
                      {showBreedDropdown && filteredBreeds.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-[#DFE1E6] rounded-md shadow-lg max-h-48 overflow-y-auto">
                          {filteredBreeds.map((breed, index) => (
                            <div
                              key={index}
                              onClick={() => {
                                setFormData(prev => ({ ...prev, breed }));
                                setBreedSearch(breed);
                                setShowBreedDropdown(false);
                              }}
                              className="px-3 py-2 text-xs hover:bg-[#F4F5F7] cursor-pointer text-[#172B4D]"
                            >
                              {breed}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {/* Row 4: Sex, Neutered Status */}
                <div className="grid grid-cols-2 gap-3">

                  <div>
                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-2">
                      Neutered Status <span className="text-[#DE350B]">*</span>
                    </label>
                    <div className="flex gap-4 mt-1">
                      <label className="flex items-center gap-1.5 text-xs text-[#172B4D] font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="neutered"
                          value="Intact"
                          checked={formData.neutered === "Intact"}
                          onChange={handleChange}
                          className="text-[#0052CC] focus:ring-[#0052CC] w-3.5 h-3.5"
                        />
                        Intact
                      </label>
                      <label className="flex items-center gap-1.5 text-xs text-[#172B4D] font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="neutered"
                          value="Neutered"
                          checked={formData.neutered === "Neutered"}
                          onChange={handleChange}
                          className="text-[#0052CC] focus:ring-[#0052CC] w-3.5 h-3.5"
                        />
                        Neutered
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-2">
                      Housing Condition <span className="text-[#DE350B]">*</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <label className="flex items-center gap-1.5 text-xs text-[#172B4D] font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="housing"
                          checked={formData.housing === "Indoor"}
                          onChange={() => setFormData({ ...formData, housing: "Indoor" })}
                          className="text-[#0052CC] focus:ring-[#0052CC] w-3 h-3"
                        />
                        Indoor
                      </label>
                      <label className="flex items-center gap-1.5 text-xs text-[#172B4D] font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="housing"
                          checked={formData.housing === "Outdoor"}
                          onChange={() => setFormData({ ...formData, housing: "Outdoor" })}
                          className="text-[#0052CC] focus:ring-[#0052CC] w-3 h-3"
                        />
                        Outdoor
                      </label>
                      <label className="flex items-center gap-1.5 text-xs text-[#172B4D] font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="housing"
                          checked={formData.housing === "Indoor & Outdoor"}
                          onChange={() => setFormData({ ...formData, housing: "Indoor & Outdoor" })}
                          className="text-[#0052CC] focus:ring-[#0052CC] w-3 h-3"
                        />
                        Indoor & Outdoor
                      </label>
                    </div>
                  </div>
                </div>

                {/* Card 3: Age & Size */}

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-[10px] font-semibold text-[#172B4D]">
                      Age & Birth Date
                    </label>

                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className=" gap-2">
                      <label className="flex items-center gap-1.5 text-xs text-[#172B4D] font-medium cursor-pointer pb-2">
                        <input
                          type="radio"
                          name="ageInputMode"
                          checked={ageInputMode === "age"}
                          onChange={() => setAgeInputMode("age")}
                          className="text-[#0052CC] focus:ring-[#0052CC] w-3 h-3"
                        />
                        Age
                      </label>
                      <div className="flex gap-2">
                        <div className="flex gap-2">
                          <input
                            type="number"
                            name="age"
                            value={formData.age}
                            onChange={handleChange}
                            disabled={ageInputMode === "birthDate"}
                            min="0"
                            className={`w-full px-2.5 py-1.5 border rounded focus:outline-none text-xs ${ageInputMode === "birthDate" ? "bg-[#F4F5F7] border-[#DFE1E6] text-[#A5ADBA] cursor-not-allowed" : "bg-white border-[#DFE1E6] focus:border-[#0052CC]"}`}
                            placeholder="Years"
                          />
                        </div>
                        <div>
                          <input
                            type="number"
                            name="ageMonths"
                            value={formData.ageMonths || ""}
                            onChange={handleChange}
                            disabled={ageInputMode === "birthDate"}
                            min="0"
                            className={`w-full px-2.5 py-1.5 border rounded focus:outline-none text-xs ${ageInputMode === "birthDate" ? "bg-[#F4F5F7] border-[#DFE1E6] text-[#A5ADBA] cursor-not-allowed" : "bg-white border-[#DFE1E6] focus:border-[#0052CC]"}`}
                            placeholder="Months"
                          />
                        </div>
                      </div>

                    </div>
                    <div>

                      <label className="flex items-center gap-1.5 text-xs text-[#172B4D] font-medium cursor-pointer pb-2">
                        <input
                          type="radio"
                          name="ageInputMode"
                          checked={ageInputMode === "birthDate"}
                          onChange={() => setAgeInputMode("birthDate")}
                          className="text-[#0052CC] focus:ring-[#0052CC] w-3 h-3"
                        />
                        Birth Date
                      </label>
                      <div>
                        <input
                          type="date"
                          name="birthDate"
                          value={formData.birthDate}
                          onChange={handleChange}
                          disabled={ageInputMode === "age"}
                          className={`w-full px-2.5 py-1.5 border rounded focus:outline-none text-xs ${ageInputMode === "age" ? "bg-[#F4F5F7] border-[#DFE1E6] text-[#A5ADBA] cursor-not-allowed" : "bg-white border-[#DFE1E6] focus:border-[#0052CC]"}`}
                        />
                      </div>
                    </div>

                  </div>
                </div>

                {/* Row 6: Housing Condition, Weight */}
                <div className="grid grid-cols-2 gap-2  ">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-2">
                      Weight (kg) <span className="text-[#DE350B]">*</span>
                    </label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs h-[36px]"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Owner Information */}
            <div className="border-t border-[#DFE1E6] pt-3">
              <div className="flex items-center gap-1.5 mb-2.5">
                <div className="w-0.5 h-4 bg-[#0052CC] rounded-full"></div>
                <h3 className="text-xs font-semibold text-[#172B4D]">Owner Information</h3>
              </div>

              <div className="flex bg-[#F4F5F7] p-1 rounded-md mb-3 w-max">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, ownerType: "New" })}
                  className={`px-4 py-1.5 text-xs font-semibold rounded ${formData.ownerType === "New"
                    ? "bg-white text-[#172B4D] shadow-sm"
                    : "text-[#5E6C84] hover:text-[#172B4D]"
                    }`}
                >
                  New Owner
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, ownerType: "Existing" })}
                  className={`px-4 py-1.5 text-xs font-semibold rounded ${formData.ownerType === "Existing"
                    ? "bg-white text-[#172B4D] shadow-sm"
                    : "text-[#5E6C84] hover:text-[#172B4D]"
                    }`}
                >
                  Existing Owner
                </button>
              </div>

              {formData.ownerType === "New" ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                        First Name <span className="text-[#DE350B]">*</span>
                      </label>
                      <input
                        type="text"
                        name="ownerFirstName"
                        value={formData.ownerFirstName}
                        onChange={handleChange}
                        required={formData.ownerType === "New"}
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                        placeholder="e.g. John"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                        Last Name <span className="text-[#DE350B]">*</span>
                      </label>
                      <input
                        type="text"
                        name="ownerLastName"
                        value={formData.ownerLastName}
                        onChange={handleChange}
                        required={formData.ownerType === "New"}
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                        placeholder="e.g. Smith"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                        Phone Number <span className="text-[#DE350B]">*</span>
                      </label>
                      <input
                        type="tel"
                        name="ownerPhone"
                        value={formData.ownerPhone}
                        onChange={handleChange}
                        required={formData.ownerType === "New"}
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        name="ownerEmail"
                        value={formData.ownerEmail}
                        onChange={handleChange}
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                        placeholder="john.smith@example.com"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                      Search Existing Owner <span className="text-[#DE350B]">*</span>
                    </label>
                    <input
                      type="text"
                      name="existingOwnerSearch"
                      value={formData.existingOwnerSearch}
                      onChange={handleChange}
                      required={formData.ownerType === "Existing"}
                      className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                      placeholder="Search by First Name, Last Name, Phone, or Email"
                    />
                    <p className="text-[10px] text-[#5E6C84] mt-1">
                      * In a real application, this would show a dropdown of matching owners to select.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Health Status */}
            <div className="border-t border-[#DFE1E6] pt-3">
              <div className="flex items-center gap-1.5 mb-2.5">
                <div className="w-0.5 h-4 bg-[#0052CC] rounded-full"></div>
                <h3 className="text-xs font-semibold text-[#172B4D]">Health Status</h3>
              </div>
              <div className="space-y-3">
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 text-xs text-[#172B4D]">
                    <input
                      type="radio"
                      name="healthStatus"
                      value="Healthy"
                      checked={formData.healthStatus === "Healthy"}
                      onChange={handleChange}
                      className="text-[#0052CC] focus:ring-[#0052CC]"
                    />
                    Healthy
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-[#172B4D]">
                    <input
                      type="radio"
                      name="healthStatus"
                      value="Disease History"
                      checked={formData.healthStatus === "Disease History"}
                      onChange={handleChange}
                      className="text-[#0052CC] focus:ring-[#0052CC]"
                    />
                    Disease History
                  </label>
                </div>

                {formData.healthStatus === "Disease History" && (
                  <div>
                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                      Diseases <span className="text-[#DE350B]">*</span>
                    </label>
                    <div className="flex gap-2 mb-2 relative" ref={diseaseContainerRef}>
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={diseaseSearch}
                          onChange={(e) => {
                            setDiseaseSearch(e.target.value);
                            setShowDiseaseDropdown(true);
                          }}
                          onFocus={() => setShowDiseaseDropdown(true)}
                          onBlur={() => setTimeout(() => setShowDiseaseDropdown(false), 200)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addDisease())}
                          className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                          placeholder="Search or type disease and press Add"
                          autoComplete="off"
                        />
                        {showDiseaseDropdown && filteredDiseases.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-white border border-[#DFE1E6] rounded-md shadow-lg max-h-48 overflow-y-auto">
                            {filteredDiseases.map((d, i) => (
                              <div
                                key={i}
                                onClick={() => addDisease(d)}
                                className="px-3 py-2 text-xs hover:bg-[#F4F5F7] cursor-pointer text-[#172B4D]"
                              >
                                {d}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => addDisease()}
                        className="px-3 py-1.5 bg-[#F4F5F7] text-[#172B4D] border border-[#DFE1E6] rounded hover:bg-[#EBECF0] transition-colors font-medium text-xs flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add
                      </button>
                    </div>
                    {formData.diseaseHistory.length > 0 && (
                      <div className="flex flex-wrap gap-2 p-2 border border-[#DFE1E6] rounded-md min-h-[40px]">
                        {formData.diseaseHistory.map((d, i) => (
                          <span key={i} className="inline-flex items-center gap-1 px-2 py-1 bg-[#EAE6FF] text-[#403294] text-[10px] font-medium rounded-full">
                            {d}
                            <button
                              type="button"
                              onClick={() => removeDisease(d)}
                              className="text-[#403294] hover:text-[#281b6c]"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Active Score */}
            <div className="border-t border-[#DFE1E6] pt-3">
              <div className="flex items-center gap-1.5 mb-2.5">
                <div className="w-0.5 h-4 bg-[#0052CC] rounded-full"></div>
                <h3 className="text-xs font-semibold text-[#172B4D]">Active Score</h3>
              </div>
              <div className="space-y-4">

                <div className="flex bg-[#F4F5F7] p-1 rounded-md mb-2 w-max">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, activeScoreMethod: "Visual" })}
                    className={`px-4 py-1.5 text-xs font-semibold rounded ${formData.activeScoreMethod === "Visual"
                      ? "bg-white text-[#172B4D] shadow-sm"
                      : "text-[#5E6C84] hover:text-[#172B4D]"
                      }`}
                  >
                    Visual Active Score
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, activeScoreMethod: "Assessment" })}
                    className={`px-4 py-1.5 text-xs font-semibold rounded ${formData.activeScoreMethod === "Assessment"
                      ? "bg-white text-[#172B4D] shadow-sm"
                      : "text-[#5E6C84] hover:text-[#172B4D]"
                      }`}
                  >
                    Active Score Assessment
                  </button>
                </div>

                {/* Visual Active Score */}
                {formData.activeScoreMethod === "Visual" && (
                  <div>
                    <label className="block text-[10px] font-semibold text-[#172B4D] mb-2">
                      Select Visual Active Score
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, visualActiveScore: 10 }))}
                        className={`flex flex-col items-center justify-center p-3 border rounded-md transition-colors ${formData.visualActiveScore === 10
                          ? "border-[#0052CC] bg-[#DEEBFF] text-[#0052CC]"
                          : "border-[#DFE1E6] bg-white text-[#5E6C84] hover:bg-[#F4F5F7]"
                          }`}
                      >
                        <Activity className="w-6 h-6 mb-1.5" />
                        <span className="text-xs font-medium">Very Active</span>
                        <span className="text-[10px] opacity-80">(10 pts)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, visualActiveScore: 5 }))}
                        className={`flex flex-col items-center justify-center p-3 border rounded-md transition-colors ${formData.visualActiveScore === 5
                          ? "border-[#0052CC] bg-[#DEEBFF] text-[#0052CC]"
                          : "border-[#DFE1E6] bg-white text-[#5E6C84] hover:bg-[#F4F5F7]"
                          }`}
                      >
                        <Battery className="w-6 h-6 mb-1.5" />
                        <span className="text-xs font-medium">Moderately Active</span>
                        <span className="text-[10px] opacity-80">(5 pts)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, visualActiveScore: 0 }))}
                        className={`flex flex-col items-center justify-center p-3 border rounded-md transition-colors ${formData.visualActiveScore === 0
                          ? "border-[#0052CC] bg-[#DEEBFF] text-[#0052CC]"
                          : "border-[#DFE1E6] bg-white text-[#5E6C84] hover:bg-[#F4F5F7]"
                          }`}
                      >
                        <Moon className="w-6 h-6 mb-1.5" />
                        <span className="text-xs font-medium">Not Very Active</span>
                        <span className="text-[10px] opacity-80">(0 pts)</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Active Score Assessment */}
                {formData.activeScoreMethod === "Assessment" && (
                  <div className="p-3 bg-[#F4F5F7] rounded-md border border-[#DFE1E6]">
                    <p className="text-[10px] text-[#5E6C84] mb-3 font-medium">1. How much physical exercise did your dog get today? <span className="text-[#DE350B]">*</span></p>

                    <div className="space-y-2 mb-3">
                      {[
                        { label: "< 30 minutes", value: 2 },
                        { label: "0.5 - 1 hour", value: 5 },
                        { label: "1 - 2 hours", value: 8 },
                        { label: "2 - 3 hours", value: 9 },
                        { label: "> 3 hours", value: 10 },
                      ].map((option) => (
                        <label key={option.value} className="flex items-center gap-2 text-xs text-[#172B4D] bg-white p-2 rounded border border-[#DFE1E6] cursor-pointer hover:bg-[#F4F5F7] transition-colors">
                          <input
                            type="radio"
                            name="assessmentQ1"
                            value={option.value}
                            checked={formData.assessmentAnswers[0] === option.value}
                            onChange={() => setFormData(prev => ({ ...prev, assessmentAnswers: [option.value] }))}
                            className="text-[#0052CC] focus:ring-[#0052CC] w-3 h-3"
                          />
                          {option.label}
                        </label>
                      ))}
                    </div>

                    {assessmentScore !== null && (
                      <div className="flex justify-end items-center gap-2 pt-2 border-t border-[#DFE1E6]">
                        <span className="text-[10px] text-[#5E6C84] font-medium">Assessment Score:</span>
                        <span className="px-2 py-0.5 bg-[#E3FCEF] text-[#006644] text-xs font-bold rounded-full border border-[#006644] border-opacity-20">
                          {assessmentScore} / 10
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-2 pt-3 border-t border-[#DFE1E6]">
              <button
                type="button"
                onClick={() => navigate("/patients")}
                className="flex-[0.5] px-3 py-1.5 border border-[#DFE1E6] text-[#172B4D] bg-white rounded hover:bg-[#F4F5F7] transition-colors font-medium text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleActionClick("save")}
                className="flex-1 px-3 py-1.5 border border-[#0052CC] text-[#0052CC] bg-white rounded hover:bg-[#DEEBFF] transition-colors font-medium text-xs flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                Save Only
              </button>
              <button
                type="button"
                onClick={() => handleActionClick("visit")}
                className="flex-1 px-3 py-1.5 bg-[#0052CC] text-white rounded hover:bg-[#0747A6] transition-colors font-medium text-xs flex items-center justify-center gap-1.5"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                Save & Visit
              </button>
            </div>
          </form>
        </div>
      </div >

      {/* Save Confirmation Modal */}
      {
        showSaveModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B4D]/30 backdrop-blur-sm">
            <div className="bg-white rounded-lg p-5 w-full max-w-sm shadow-xl">
              <h3 className="text-sm font-bold text-[#172B4D] mb-2">Confirm Registration</h3>
              <p className="text-xs text-[#5E6C84] mb-4">
                Are you sure you want to save this patient's information?
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowSaveModal(false)}
                  className="px-4 py-1.5 border border-[#DFE1E6] text-[#172B4D] bg-white rounded hover:bg-[#F4F5F7] text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleFinalSave}
                  className="px-4 py-1.5 bg-[#0052CC] text-white rounded hover:bg-[#0747A6] text-xs font-medium"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* Save & Visit Modal */}
      {
        showVisitModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B4D]/30 backdrop-blur-sm">
            <div className="bg-white rounded-lg p-5 w-full max-w-sm shadow-xl">
              <h3 className="text-sm font-bold text-[#172B4D] mb-1">Create New Visit</h3>
              <p className="text-xs text-[#5E6C84] mb-3">
                Patient will be saved and added to the visit queue.
              </p>

              {/* Patient Info Card - reference style */}
              <div className="bg-[#F4F5F7] rounded-lg px-3.5 py-3 mb-4">
                <p className="text-lg font-bold text-[#0052CC] leading-tight">{formData.name || "—"}</p>
                {formData.hn && <p className="text-[10px] text-[#5E6C84] mb-1">({formData.hn})</p>}
                <div className="flex items-center flex-wrap gap-x-1 mt-1">
                  {[
                    formData.species?.toLowerCase(),
                    formData.breed?.toLowerCase() || (formData.breedType === "Mixed breed" ? "mixed breed" : null),
                    formData.gender?.toLowerCase(),
                    ageInputMode === "birthDate" && formData.birthDate
                      ? (() => {
                        const birth = new Date(formData.birthDate);
                        const now = new Date();
                        const totalMonths = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
                        const y = Math.floor(totalMonths / 12);
                        const m = totalMonths % 12;
                        return `${y > 0 ? y + " year" + (y > 1 ? "s" : "") + " " : ""}${m > 0 ? m + " month" + (m > 1 ? "s" : "") : ""}`.trim();
                      })()
                      : formData.age
                        ? `${formData.age} year${Number(formData.age) !== 1 ? "s" : ""}${formData.ageMonths ? " " + formData.ageMonths + " months" : ""}`
                        : null,
                  ].filter(Boolean).map((info, i, arr) => (
                    <span key={i} className="flex items-center gap-x-1">
                      <span className="text-[11px] text-[#5E6C84]">{info}</span>
                      {i < arr.length - 1 && <span className="text-[#C1C7D0] text-[11px]">|</span>}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div>
                  <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                    Check-in Weight (kg)
                  </label>
                  <input
                    type="number"
                    value={visitData.weight}
                    onChange={(e) => setVisitData(prev => ({ ...prev, weight: e.target.value }))}
                    className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                    Assigned Doctor (Optional)
                  </label>
                  <select
                    value={visitData.assignedDoctor}
                    onChange={(e) => setVisitData(prev => ({ ...prev, assignedDoctor: e.target.value }))}
                    className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                  >
                    <option value="">Any Available Doctor</option>
                    <option value="Dr. Sarah Wilson">Dr. Sarah Wilson</option>
                    <option value="Dr. Michael Chen">Dr. Michael Chen</option>
                    <option value="Dr. Jennifer Lee">Dr. Jennifer Lee</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#172B4D] mb-1">
                    Chief Complaint
                  </label>
                  <input
                    type="text"
                    value={visitData.chiefComplaint}
                    onChange={(e) => setVisitData(prev => ({ ...prev, chiefComplaint: e.target.value }))}
                    className="w-full px-2.5 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
                    placeholder="e.g. Vaccination, Checkup"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowVisitModal(false)}
                  className="px-4 py-1.5 border border-[#DFE1E6] text-[#172B4D] bg-white rounded hover:bg-[#F4F5F7] text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveAndVisit}
                  className="px-4 py-1.5 bg-[#0052CC] text-white rounded hover:bg-[#0747A6] text-xs font-medium"
                >
                  Save & Visit
                </button>
              </div>
            </div>
          </div>
        )
      }
    </Layout >
  );
}
