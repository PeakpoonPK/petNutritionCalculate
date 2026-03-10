import { Layout } from "../components/Layout";
import { useParams, useNavigate } from "react-router";
import React, { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  Check,
  Stethoscope,
  FileText,
  Calculator,
  UtensilsCrossed,
  ChevronRight,
  ChevronLeft,
  Save,
  Sparkles,
  Dog,
  Cat,
  PawPrint,
  X,
  Plus,
  Fish,
  AlertTriangle,
  RotateCcw,
  Info,
  ShoppingCart,
  CloudCog,
  ExternalLink,
} from "lucide-react";
import {
  getPatient,
  getVisit,
  updateVisit,
  type Patient,
  type FoodHistoryItem,
} from "../data/store";

export interface NutrientMatchResponse {
  nutrientName: string;
  unit: string;
  percentFm: number;
  percentDm: number;
  min: number;
  max: number;
  isInRange: boolean;
}

export interface RecipeMatchResponse {
  recipeId: string;
  recipeName: string;
  compositions: string[];
  ingredients: { rawmatId: string; rawmatName: string; percentAmount: number }[];
  matchPercentage: number;
  recipeNutrients: NutrientMatchResponse[];
}

export interface FormulaIngredient {
  name: string;
  amount: number;
  unit: string;
  isCustom?: boolean;
}

export interface SelectedFormulaConfig {
  recipeId: string;
  packagingType: 'homecooked' | 'premix' | 'recipe';
  homecookedSticker?: boolean;
  homecookedContainer?: boolean;
  homecookedMixType?: 'all_in_one' | 'separated';
  showAllChemicals?: boolean;
  activeTab?: 'chemical' | 'formula';
  ingredients: FormulaIngredient[];
  daysToMake: number;
  mealsPerDay: number;
  metabolizableEnergy: number; // mock field
  gramsPerDay: number; // mock field
  recipeNutrients: NutrientMatchResponse[]; // local mutable copy
  matchPercentage: number; // local mutable copy
  saveAsNewFormula?: boolean;
  customRecipeName?: string;
}

export interface TreatmentData {
  [key: string]: any;
}

import {
  nutrientProfiles,
  mergeProfiles,
  NUTRIENT_TYPE_ORDER,
  NUTRIENT_TYPE_LABELS,
  findProfile,
  getAafcoProfiles,
  getRequirementProfiles,
  type MergedNutrient,
} from "../data/nutrientProfiles";
import { foodFormulas, rawMaterials, type RawMaterial } from "../data/foodFormulas";

export default function TreatmentProcess() {
  const { id, visitId } = useParams<{ id: string; visitId: string }>();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedTab, setSelectedTab] = useState("homecooked");
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const patient = id ? getPatient(id) : undefined;
  const visit = visitId ? getVisit(visitId) : undefined;

  const [treatmentData, setTreatmentData] = useState<TreatmentData>(
    visit?.treatment || {}
  );

  const isReadOnly = visit ? ['completed', 'billed', 'closed'].includes(visit.status) : false;

  if (!patient || !visit) {
    return (
      <Layout title="Not Found">
        <div className="text-center py-12">
          <p className="text-[#5E6C84]">Data not found</p>
        </div>
      </Layout>
    );
  }

  const steps = [
    {
      number: 1,
      title: "Physical Examination",
      icon: Stethoscope,
      description: "Vital Signs",
    },
    {
      number: 2,
      title: "Nutrition Requirement",
      icon: FileText,
      description: "Assessment",
    },
    {
      number: 3,
      title: "Personalize Nutrient Requirement",
      icon: Calculator,
      description: "Personalized",
    },
    {
      number: 4,
      title: "Product Matching",
      icon: UtensilsCrossed,
      description: "Diet Plan & Formula",
    },
    {
      number: 5,
      title: "Order Summary",
      icon: ShoppingCart,
      description: "Review & Checkout",
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    setShowConfirmModal(true);
  };

  const finalizeOrder = () => {
    if (visitId) {
      updateVisit(visitId, {
        status: "completed",
        department: "Billing",
        treatment: treatmentData,
      });
      navigate(`/`);
    }
  };

  const updateTreatmentField = (field: keyof TreatmentData, value: any) => {
    setTreatmentData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Layout title={`Treatment - ${patient.name}`}>
      <button
        onClick={() => navigate(`/patients/${id}`)}
        className="mb-3 text-[#5E6C84] hover:text-[#172B4D] flex items-center gap-1.5 transition-colors font-medium text-xs"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to patient
      </button>

      {/* Progress Steps - Compact */}
      <div className="bg-white rounded border border-[#DFE1E6] p-3 mb-3">
        <div className="flex items-center justify-between relative">
          {/* Progress Line */}
          <div className="absolute top-4 left-[10%] right-[10%] h-0.5 bg-[#DFE1E6] -z-10">
            <div
              className="h-full bg-[#0052CC] transition-all duration-500"
              style={{
                width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
              }}
            />
          </div>

          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;

            return (
              <div
                key={step.number}
                className={`flex flex-col items-center flex-1 relative ${isReadOnly ? 'cursor-pointer group' : 'cursor-default'}`}
                onClick={() => isReadOnly && setCurrentStep(step.number)}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 group-hover:ring-4 group-hover:ring-[#0052CC]/10 ${isCompleted
                    ? "bg-[#00875A] text-white"
                    : isActive
                      ? "bg-[#0052CC] text-white scale-110"
                      : "bg-[#F4F5F7] text-[#5E6C84]"
                    }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>
                <p
                  className={`mt-1.5 text-[10px] font-semibold text-center transition-colors ${isActive
                    ? "text-[#0052CC]"
                    : isCompleted
                      ? "text-[#00875A]"
                      : "text-[#5E6C84]"
                    }`}
                >
                  {step.title}
                </p>
                <p className="text-[9px] text-[#5E6C84] text-center">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Patient Info Bar - Compact */}
      <div className="bg-white rounded border border-[#DFE1E6] p-2.5 mb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#0052CC] rounded flex items-center justify-center">
              {patient.species.toLowerCase() === "dog" ? (
                <Dog className="w-4 h-4 text-white" />
              ) : patient.species.toLowerCase() === "cat" ? (
                <Cat className="w-4 h-4 text-white" />
              ) : (
                <PawPrint className="w-4 h-4 text-white" />
              )}
            </div>
            <div>
              <p className="font-semibold text-[#172B4D] text-xs">
                {patient.name} <span className="text-[#5E6C84] font-normal">— Owner: {patient.ownerName}</span>
              </p>
              <p className="text-[10px] text-[#5E6C84]">
                {patient.species} • {patient.breed}
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="text-right">
              <p className="text-[9px] text-[#5E6C84] mb-0.5">Weight</p>
              <p className="font-semibold text-[#172B4D] text-xs">{patient.weight} kg</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-[#5E6C84] mb-0.5">Age</p>
              <p className="font-semibold text-[#172B4D] text-xs">{patient.age} yrs</p>
            </div>
          </div>
        </div>
        {visit.chiefComplaint && (
          <div className="mt-2 pt-2 border-t border-[#DFE1E6]">
            <p className="text-[9px] font-semibold text-[#5E6C84] mb-0.5 uppercase">Chief Complaint</p>
            <p className="text-[10px] text-[#172B4D]">{visit.chiefComplaint}</p>
          </div>
        )}
      </div>

      {/* Step Content */}
      <div className="bg-white rounded border border-[#DFE1E6] p-4">
        {currentStep === 1 && (
          <Step1PhysicalExam
            data={treatmentData}
            onUpdate={updateTreatmentField}
            species={patient.species}
            isReadOnly={isReadOnly}
          />
        )}
        {currentStep === 2 && (
          <Step2NutrientReq
            data={treatmentData}
            onUpdate={updateTreatmentField}
            patient={patient}
            isReadOnly={isReadOnly}
          />
        )}
        {currentStep === 3 && (
          <Step3NutrientProfile
            data={treatmentData}
            onUpdate={updateTreatmentField}
            patient={patient}
            isReadOnly={isReadOnly}
          />
        )}
        {currentStep === 4 && (
          <Step4ProductMatching
            data={treatmentData}
            onUpdate={updateTreatmentField}
            isReadOnly={isReadOnly}
            patient={patient}
          />
        )}
        {currentStep === 5 && (
          <Step5OrderSummary
            data={treatmentData}
            onUpdate={updateTreatmentField}
            patient={patient}
            onConfirm={handleComplete}
            isReadOnly={isReadOnly}
          />
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6 pt-4 border-t border-[#DFE1E6]">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-[#DFE1E6] text-[#172B4D] bg-white rounded hover:bg-[#F4F5F7] transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-xs"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Previous
          </button>

          {currentStep < steps.length ? (
            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0052CC] text-white rounded hover:bg-[#0747A6] transition-colors font-medium text-xs"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : !isReadOnly ? (
            <button
              onClick={handleComplete}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00875A] text-white rounded hover:bg-[#006644] transition-all font-medium text-xs"
            >
              <Save className="w-3.5 h-3.5" />
              Complete & Save
            </button>
          ) : (
            <button
              onClick={() => window.open(`/patients/${id}/treatment/${visitId}/view`, '_blank')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0052CC] text-white rounded hover:bg-[#0747A6] transition-all font-medium text-xs shadow-sm"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Report PDF
            </button>
          )}
        </div>
      </div>

      <OrderConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onFinalize={finalizeOrder}
        data={treatmentData}
      />

      <TreatmentSummaryPDF
        data={treatmentData}
        patient={patient}
      />
    </Layout>
  );
}

type BcsQuestion = { index: number; text: string; score: number };
type BcsSection = { title: string; section: string; order: number; questions: BcsQuestion[] };

const dogBcsQuestions: BcsSection[] = [
  {
    title: "Observe and palpate the rib area",
    section: "ribArea",
    order: 1,
    questions: [
      { index: 1, text: "Clearly visible, no fat or muscle coverage when palpated.", score: 0 },
      { index: 2, text: "Clearly visible, no fat, with slight muscle coverage when palpated.", score: 0.2 },
      { index: 3, text: "Easily palpable with slight fat covering.", score: 0.4 },
      { index: 4, text: "Palpable with fat coverage.", score: 0.6 },
      { index: 5, text: "Hard to palpate, with significant fat coverage.", score: 0.8 },
      { index: 6, text: "Cannot palpate, large fat accumulation, must press hard, fat accumulates around the neck.", score: 1 }
    ]
  },
  {
    title: "Spine and waist area",
    section: "waistArea",
    order: 2,
    questions: [
      { index: 1, text: "Clearly visible, no fat or muscle coverage when palpated.", score: 0 },
      { index: 2, text: "Clearly visible, no fat, with slight muscle coverage when palpated.", score: 0.17 },
      { index: 3, text: "Clearly visible from above.", score: 0.33 },
      { index: 4, text: "Slight fat and muscle coverage.", score: 0.5 },
      { index: 5, text: "Difficult to palpate, beginning fat accumulation present.", score: 0.67 },
      { index: 6, text: "Cannot palpate, fat accumulation present.", score: 0.83 },
      { index: 7, text: "Cannot palpate, significant fat accumulation.", score: 1 }
    ]
  },
  {
    title: "Hip bones",
    section: "hibBonesArea",
    order: 3,
    questions: [
      { index: 1, text: "Clearly visible, no fat or muscle coverage when palpated.", score: 0 },
      { index: 2, text: "Clearly visible, no fat, with slight muscle coverage when palpated.", score: 0.14 },
      { index: 3, text: "Clearly visible.", score: 0.28 },
      { index: 4, text: "Slight fat and muscle coverage.", score: 0.42 },
      { index: 5, text: "Fat and muscle coverage with palpable bony performance.", score: 0.57 },
      { index: 6, text: "Difficult to palpate, begining fat accumulation.", score: 0.71 },
      { index: 7, text: "Cannot palpate, fat accumulation present.", score: 0.85 },
      { index: 8, text: "Cannot palpate, significant fat accumulation.", score: 1 }
    ]
  },
  {
    title: "Observing the upper body and waist",
    section: "upperbodyAndWaistArea",
    order: 4,
    questions: [
      { index: 1, text: "Hourglass shape when viewed from above.", score: 0 },
      { index: 2, text: "Tapered waist.", score: 0.2 },
      { index: 3, text: "Slightly tapered waist.", score: 0.4 },
      { index: 4, text: "Waist begining to straighten.", score: 0.6 },
      { index: 5, text: "Straight waist.", score: 0.8 },
      { index: 6, text: "Beer barrel shape when viewed from above.", score: 1 }
    ]
  },
  {
    title: "Observing and palpate the base of the tail",
    section: "baseOfTailArea",
    order: 5,
    questions: [
      { index: 1, text: "No tissue between bone and skin.", score: 0 },
      { index: 2, text: "Bone is palpable.", score: 0.2 },
      { index: 3, text: "Bone is not palpable.", score: 0.4 },
      { index: 4, text: "Unable to feel bone, base of tails shows begining of fat accumulation.", score: 0.6 },
      { index: 5, text: "Unable to feel bone, fat accumulation at the base of the tail.", score: 0.8 },
      { index: 6, text: "Unable to feel bone, significant fat accumulation at the base of the tail.", score: 1 }
    ]
  }
];

const catBcsQuestions: BcsSection[] = [
  ...dogBcsQuestions, // Same base sections essentially mapped to same struct from the request
];

const dogAdditionalNutrients = [
  "Hand2010YoungAdult1-7Y(NormalBCS)", "Hand2010YoungAdult1-7Y(Obese)", "Hand2010MatureAdult>7Y(NormalBCS)",
  "Hand2010MatureAdult>7Y(Obese)", "Hand2010ReproducingMating", "Hand2010ReproducingGestation/Lactation",
  "Hand2010PostWean-1Y(<25kgAdultBW)", "Hand2010PostWean-1Y(>25kgAdultBW)", "Hand2010GiantBreed",
  "WeightLoss", "WeightObesityPrevention", "Hyperlipidemia", "Diabetic(+Fiber+CHO)", "Cancer",
  "AdverseReactionFood", "Osteoarthrtis", "CognitiveDysfunction", "CardiovascularDizClassIa",
  "CardiovascularDizClassIb,II,III", "CKD(NormalK)", "PurineUrolith", "CalciumOxalate",
  "CalciumPhosphate", "CystineUrolith", "StruviteUrolithDissolution", "StruviteUrolithPrevention",
  "SilicaUrolith", "PeriodontalDisease", "Gastritis/GastroduodenalUlceration(HighDigestibility)",
  "Gastritis/GastroduodenalUlceration(FoodElimination)", "GastricMotility&Emptying",
  "AcuteGastroenteritis/Enteritis(HighDigest)", "AcuteGastroenteritis/Enteritis(HighFiber)",
  "IBD(HighDigest)", "IBD(HighFiber)", "ProteinLossingEnteropathies", "ShortBowelSyndrome",
  "SmallIntestinalBacterialGrowth", "ColitisAdult(HighDigest)", "ColitisGrowing(HighDigest)",
  "ColitisAdult(HighFiber)", "ColitisGrowing(HighFiber)", "IdiopathicBowelSyndrome",
  "Constipation", "Obstipation/Megacolon", "Flatulence", "EPI", "Acute/ChronicPancreatitis(Normal)",
  "Acute/ChronicPancreatitis(Obese/HighTG)", "HepatobiliaryDisease"
];

const catAdditionalNutrients = [
  "Hand2010YoungAdult1-7Y(NormalBCS)", "Hand2010YoungAdult1-7Y(Obese)", "Hand2010MatureAdult>7Y(NormalBCS)",
  "Hand2010MatureAdult>7Y(Obese)", "Hand2010ReproducingMating", "Hand2010ReproducingGestation/Lactation",
  "Hand2010PostWean-1Y", "WeightLoss", "WeightObesityPrevention", "Hyperlipidemia",
  "Diabetic(+Fiber+CHO)", "Diabetic(-CHO+Protein)", "Cancer", "AdverseReactionFood",
  "CardiovascularDiz", "CKD(NormalK)", "StruviteUrolithDissolution", "StruviteUrolithPrevention",
  "CalciumOxalateUrolith", "Struvite+CalciuOxalatePrevention", "PeriodontalDisease",
  "Gastritis/GastroduodenalUlceration(HighDigestibility)", "Gastritis/GastroduodenalUlceration(FoodElimination)",
  "GastricMotility&Emptying", "AcuteGastroenteritis/Enteritis(HighDigest)", "AcuteGastroenteritis/Enteritis(HighFiber)",
  "IBD(HighDigest)", "IBD(HighFiber)", "ProteinLossingEnteropathies", "ShortBowelSyndrome",
  "SmallIntestinalBacterialGrowth", "ColitisAdult(HighDigest)", "ColitisGrowing(HighDigest)",
  "ColitisAdult(HighFiber)", "ColitisGrowing(HighFiber)", "Constipation", "Obstipation/Megacolon",
  "Flatulence", "EPI", "Acute/ChronicPancreatitis(Normal)", "Acute/ChronicPancreatitis(Obese/HighTG)",
  "HepaticLipidosis/Cholangitis", "HepatobiliaryDisease"
];

// Step 1: Physical Examination
function Step1PhysicalExam({
  data,
  onUpdate,
  species,
  isReadOnly = false,
}: {
  data: TreatmentData;
  onUpdate: (field: keyof TreatmentData, value: any) => void;
  species?: string;
  isReadOnly?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"general" | "blood">("general");
  const [showBcsModal, setShowBcsModal] = useState(false);
  const [bcsAnswers, setBcsAnswers] = useState<Record<string, number>>({});

  const [diseaseSearch, setDiseaseSearch] = useState("");
  const [showDiseaseDropdown, setShowDiseaseDropdown] = useState(false);
  const diseaseContainerRef = useRef<HTMLDivElement>(null);

  const commonDiseases = [
    "Parvovirus", "Rabies", "Heartworm", "Feline Leukemia (FeLV)",
    "Kennel Cough", "Lyme Disease", "Feline Immunodeficiency Virus (FIV)",
    "Distemper", "Diabetes", "Kidney Disease"
  ];



  const filteredDiseases = commonDiseases
    .filter((d: string) => d.toLowerCase().includes(diseaseSearch.toLowerCase()) && !(data.diagnosisList || []).includes(d));

  const addDisease = (diseaseToAdd: string = diseaseSearch) => {
    if (diseaseToAdd.trim() && !(data.diagnosisList || []).includes(diseaseToAdd.trim())) {
      onUpdate("diagnosisList", [...(data.diagnosisList || []), diseaseToAdd.trim()]);
      setDiseaseSearch("");
      setShowDiseaseDropdown(false);
    }
  };

  const removeDisease = (disease: string) => {
    onUpdate("diagnosisList", (data.diagnosisList || []).filter((d: string) => d !== disease));
  };

  const isDog = species === "Dog";
  const bcsQuestionnaire = isDog ? dogBcsQuestions : catBcsQuestions;

  const handleAssessmentChange = (sectionId: string, score: number) => {
    const newAnswers = { ...bcsAnswers, [sectionId]: score };
    setBcsAnswers(newAnswers);

    const answeredSections = Object.keys(newAnswers).length;
    const totalSections = bcsQuestionnaire.length;

    if (answeredSections === totalSections) {
      // Calculate total average score (0 to 1) 
      const sum = Object.values(newAnswers).reduce((a, b) => a + b, 0);
      const avgScore = sum / totalSections;

      // Map average score to BCS 1-9 scale. 
      // 0 -> 1, 1 -> 9. 
      // Formula: Math.round(avgScore * 8) + 1
      const mappedBcs = Math.round(avgScore * 8) + 1;

      onUpdate("bodyConditionScore", mappedBcs);

      // Close the modal and optionally reset answers or keep them
      setTimeout(() => setShowBcsModal(false), 500);
    }
  };

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex border-b border-[#DFE1E6]">
        <button
          onClick={() => setActiveTab("general")}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-colors ${activeTab === "general"
            ? "border-[#0052CC] text-[#0052CC]"
            : "border-transparent text-[#5E6C84] hover:text-[#172B4D] hover:bg-[#F4F5F7]"
            }`}
        >
          General Exam
        </button>
        <button
          onClick={() => setActiveTab("blood")}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-colors ${activeTab === "blood"
            ? "border-[#0052CC] text-[#0052CC]"
            : "border-transparent text-[#5E6C84] hover:text-[#172B4D] hover:bg-[#F4F5F7]"
            }`}
        >
          Blood Test
        </button>
      </div>

      {activeTab === "general" ? (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div>
            <h3 className="text-base font-semibold text-[#172B4D] mb-1">
              General Examination
            </h3>
            <p className="text-[#5E6C84] text-xs">
              Record history, physical condition, and vital signs
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1.5">
              History Taking (CC, PI, PH)
            </label>
            <textarea
              value={data.historyTaking || ""}
              onChange={(e) => onUpdate("historyTaking", e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm"
              placeholder="Chief complaint, Present illness, Past history..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1.5">
              Physical Examination Notes
            </label>
            <textarea
              value={data.physicalExamination || ""}
              onChange={(e) => onUpdate("physicalExamination", e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm"
              placeholder="General appearance, mucous membranes, CRT, hydration status, etc..."
            />
          </div>



          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#172B4D] mb-1.5">
                Body Temperature (°F)
              </label>
              <input
                type="number"
                value={data.temperature || ""}
                onChange={(e) =>
                  onUpdate("temperature", parseFloat(e.target.value) || undefined)
                }
                step="0.1"
                className="w-full px-3 py-2 border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm"
                placeholder="101.5"
              />
              <p className="text-[10px] text-[#5E6C84] mt-1">
                Normal: Dog 100.4-102.5°F, Cat 100.5-102.5°F
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B4D] mb-1.5">
                Heart Rate (bpm)
              </label>
              <input
                type="number"
                value={data.heartRate || ""}
                onChange={(e) =>
                  onUpdate("heartRate", parseInt(e.target.value) || undefined)
                }
                className="w-full px-3 py-2 border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm"
                placeholder="100"
              />
              <p className="text-[10px] text-[#5E6C84] mt-1">
                Normal: Dog 60-140, Cat 120-140
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B4D] mb-1.5">
                Respiratory Rate (bpm)
              </label>
              <input
                type="number"
                value={data.respiratoryRate || ""}
                onChange={(e) =>
                  onUpdate("respiratoryRate", parseInt(e.target.value) || undefined)
                }
                className="w-full px-3 py-2 border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm"
                placeholder="20"
              />
              <p className="text-[10px] text-[#5E6C84] mt-1">
                Normal: Dog 10-30, Cat 20-30
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#172B4D]">
                  Body Condition Score (BCS 1-9)
                </label>
                <button
                  onClick={() => setShowBcsModal(true)}
                  className="px-2 py-0.5 text-[10px] bg-[#DEEBFF] text-[#0052CC] hover:bg-[#B3D4FF] rounded font-medium transition-colors"
                >
                  Assessment Tool
                </button>
              </div>

              <div>
                <input
                  type="number"
                  value={data.bodyConditionScore || ""}
                  onChange={(e) =>
                    onUpdate("bodyConditionScore", parseInt(e.target.value) || undefined)
                  }
                  min="1"
                  max="9"
                  className="w-full px-3 py-2 border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm"
                  placeholder="Enter score 1-9"
                />
                <p className="text-[10px] text-[#5E6C84] mt-1">Score 4-5 is ideal</p>
              </div>


              {/* BCS Assessment Modal */}
              {showBcsModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                  <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[85vh] flex flex-col animate-in slide-in-from-bottom-4 duration-300">
                    <div className="flex items-center justify-between p-4 border-b border-[#DFE1E6]">
                      <div>
                        <h3 className="text-sm font-bold text-[#172B4D]">{isDog ? "Dog" : "Cat"} BCS Assessment</h3>
                        <p className="text-[11px] text-[#5E6C84] mt-0.5">
                          Answer all sections securely to calculate score ({Object.keys(bcsAnswers).length}/{bcsQuestionnaire.length})
                        </p>
                      </div>
                      <button
                        onClick={() => setShowBcsModal(false)}
                        className="text-[#5E6C84] hover:text-[#172B4D] hover:bg-[#F4F5F7] p-1.5 rounded-full transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-4 overflow-y-auto space-y-5 flex-1">
                      {bcsQuestionnaire.map((section: BcsSection, sIdx: number) => (
                        <div key={section.section} className="space-y-2.5">
                          <p className="text-xs font-semibold text-[#172B4D]">
                            {sIdx + 1}. {section.title}
                          </p>
                          <div className="space-y-2">
                            {section.questions.map((q: BcsQuestion) => {
                              const isSelected = bcsAnswers[section.section] === q.score;
                              return (
                                <button
                                  key={q.index}
                                  onClick={() => handleAssessmentChange(section.section, q.score)}
                                  className={`w-full text-left p-2.5 text-xs rounded-md transition-all border ${isSelected
                                    ? "bg-[#DEEBFF] border-[#0052CC] text-[#0052CC] font-medium shadow-sm"
                                    : "bg-white border-[#DFE1E6] text-[#5E6C84] hover:border-[#B3D4FF] hover:bg-[#F4F5F7]"
                                    }`}
                                >
                                  {q.text}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172B4D] mb-1.5">
              Diagnosis
            </label>
            <div className="flex gap-4 mb-3">
              <label className="flex items-center gap-2 text-sm text-[#172B4D] cursor-pointer">
                <input
                  type="radio"
                  name="diagnosisStatus"
                  value="healthy"
                  checked={data.diagnosisStatus === "healthy"}
                  onChange={() => {
                    onUpdate("diagnosisStatus", "healthy");
                    onUpdate("diagnosisList", []); // clear diseases
                    setDiseaseSearch("");
                  }}
                  className="text-[#0052CC] focus:ring-[#0052CC]"
                />
                Healthy
              </label>
              <label className="flex items-center gap-2 text-sm text-[#172B4D] cursor-pointer">
                <input
                  type="radio"
                  name="diagnosisStatus"
                  value="disease"
                  checked={data.diagnosisStatus === "disease"}
                  onChange={() => onUpdate("diagnosisStatus", "disease")}
                  className="text-[#0052CC] focus:ring-[#0052CC]"
                />
                Disease
              </label>
            </div>

            {data.diagnosisStatus === "disease" && (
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
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addDisease())}
                    className="w-full px-3 py-2 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm"
                    placeholder="Search or type disease and press Add"
                    autoComplete="off"
                  />
                  {showDiseaseDropdown && filteredDiseases.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-[#DFE1E6] rounded-md shadow-lg max-h-48 overflow-y-auto">
                      {filteredDiseases.map((d: string, i: number) => (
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
                  className="px-4 py-2 bg-[#F4F5F7] text-[#172B4D] border border-[#DFE1E6] rounded hover:bg-[#EBECF0] transition-colors font-semibold text-xs flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>
            )}

            {data.diagnosisStatus === "disease" && (data.diagnosisList || []).length > 0 && (
              <div className="flex flex-wrap gap-2 p-2 border border-[#DFE1E6] rounded-md min-h-[40px]">
                {(data.diagnosisList || []).map((d: string, i: number) => (
                  <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EAE6FF] text-[#403294] text-xs font-medium rounded-full">
                    {d}
                    <button
                      type="button"
                      onClick={() => removeDisease(d)}
                      className="text-[#403294] hover:text-[#281b6c]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-[#172B4D] mb-1">
                Blood Test Results
              </h3>
              <p className="text-[#5E6C84] text-xs">
                Record CBC and Blood Chemistry (Optional)
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={!!data.hasBloodTest}
                onChange={(e) => onUpdate("hasBloodTest", e.target.checked)}
                className="w-4 h-4 rounded text-[#0052CC] focus:ring-[#0052CC]"
              />
              <span className="text-xs font-semibold text-[#172B4D]">Include Blood Test</span>
            </label>
          </div>


          {data.hasBloodTest ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#172B4D] mb-1.5">
                  Test Date
                </label>
                <input
                  type="date"
                  value={data.bloodTestDate || ""}
                  onChange={(e) => onUpdate("bloodTestDate", e.target.value)}
                  className="w-full max-w-[200px] px-3 py-2 border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-6 pt-2">
                {/* CBC */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#172B4D] uppercase tracking-wide border-b border-[#DFE1E6] pb-1">Complete Blood Count (CBC)</h4>

                  <div className="flex items-center justify-between">
                    <label className="text-xs text-[#5E6C84]">WBC (10^9/L)</label>
                    <input type="number" step="0.1" value={data.wbc || ""} onChange={e => onUpdate("wbc", parseFloat(e.target.value))} className="w-24 px-2 py-1 text-sm border border-[#DFE1E6] rounded text-right" placeholder="-" />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-xs text-[#5E6C84]">RBC (10^12/L)</label>
                    <input type="number" step="0.1" value={data.rbc || ""} onChange={e => onUpdate("rbc", parseFloat(e.target.value))} className="w-24 px-2 py-1 text-sm border border-[#DFE1E6] rounded text-right" placeholder="-" />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-xs text-[#5E6C84]">HCT (%)</label>
                    <input type="number" step="0.1" value={data.hct || ""} onChange={e => onUpdate("hct", parseFloat(e.target.value))} className="w-24 px-2 py-1 text-sm border border-[#DFE1E6] rounded text-right" placeholder="-" />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-xs text-[#5E6C84]">PLT (10^9/L)</label>
                    <input type="number" value={data.plt || ""} onChange={e => onUpdate("plt", parseInt(e.target.value))} className="w-24 px-2 py-1 text-sm border border-[#DFE1E6] rounded text-right" placeholder="-" />
                  </div>
                </div>

                {/* Blood Chemistry */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#172B4D] uppercase tracking-wide border-b border-[#DFE1E6] pb-1">Blood Chemistry</h4>

                  <div className="flex items-center justify-between">
                    <label className="text-xs text-[#5E6C84]">BUN (mg/dL)</label>
                    <input type="number" step="0.1" value={data.bun || ""} onChange={e => onUpdate("bun", parseFloat(e.target.value))} className="w-24 px-2 py-1 text-sm border border-[#DFE1E6] rounded text-right" placeholder="-" />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-xs text-[#5E6C84]">Creatinine (mg/dL)</label>
                    <input type="number" step="0.01" value={data.creatinine || ""} onChange={e => onUpdate("creatinine", parseFloat(e.target.value))} className="w-24 px-2 py-1 text-sm border border-[#DFE1E6] rounded text-right" placeholder="-" />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-xs text-[#5E6C84]">ALT [SGPT] (U/L)</label>
                    <input type="number" value={data.alt || ""} onChange={e => onUpdate("alt", parseInt(e.target.value))} className="w-24 px-2 py-1 text-sm border border-[#DFE1E6] rounded text-right" placeholder="-" />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-xs text-[#5E6C84]">AST [SGOT] (U/L)</label>
                    <input type="number" value={data.ast || ""} onChange={e => onUpdate("ast", parseInt(e.target.value))} className="w-24 px-2 py-1 text-sm border border-[#DFE1E6] rounded text-right" placeholder="-" />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <label className="block text-xs font-semibold text-[#172B4D] mb-1.5">
                  Blood Test Notes / Interpretation
                </label>
                <textarea
                  value={data.bloodTestNotes || ""}
                  onChange={(e) => onUpdate("bloodTestNotes", e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm"
                  placeholder="Record any specific abnormalities or doctor's interpretation..."
                />
              </div>

            </div>
          ) : (
            <div className="text-center py-8 bg-[#FAFBFC] border border-dashed border-[#DFE1E6] rounded">
              <p className="text-sm text-[#5E6C84] mb-2">Blood test is not included for this visit.</p>
              <button
                onClick={() => onUpdate("hasBloodTest", true)}
                className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#DFE1E6] text-[#0052CC] hover:bg-[#DEEBFF] rounded transition-colors"
              >
                Enable Blood Test Form
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Step 2: Nutrient Requirement (formerly Diagnosis)
function Step2NutrientReq({
  data,
  onUpdate,
  patient,
  isReadOnly = false,
}: {
  data: TreatmentData;
  onUpdate: (field: keyof TreatmentData, value: any) => void;
  patient: Patient;
  isReadOnly?: boolean;
}) {
  const isDog = patient.species.toLowerCase() === "dog";
  const aafcoProfiles = getAafcoProfiles(patient.species);
  const requirementProfiles = getRequirementProfiles(patient.species);

  const [nutrientSearch, setNutrientSearch] = useState("");
  const [showNutrientDropdown, setShowNutrientDropdown] = useState(false);
  const nutrientContainerRef = useRef<HTMLDivElement>(null);

  // Pure helper: compute ideal weight from BCS values
  const computeIdealWeight = (currentBcs: number, idealBcs: number, currentWeight: number): number | undefined => {
    const bodyFatTable = [0, 0, 5, 10, 15, 20, 25, 30, 35, 40]; // index = BCS 1-9
    const currentBcsInt = Math.min(9, Math.max(1, Math.round(currentBcs)));
    const idealBcsInt = Math.min(9, Math.max(1, Math.round(idealBcs)));
    const fatCurrent = bodyFatTable[currentBcsInt] ?? 0;
    const fatIdeal = bodyFatTable[idealBcsInt] ?? 0;
    if (100 - fatIdeal === 0) return undefined;
    const raw = currentWeight * ((100 - fatCurrent) / ((100 - fatIdeal) / 100)) * 0.01;
    if (raw < 10) return Math.round(raw * 100) / 100;
    if (raw < 100) return Math.round(raw * 10) / 10;
    return Math.round(raw);
  };

  // Auto-calculate Ideal Weight whenever Current BCS or Ideal BCS changes
  useEffect(() => {
    if (data.bodyConditionScore && data.idealBcs) {
      const result = computeIdealWeight(data.bodyConditionScore, data.idealBcs, patient.weight);
      if (result !== undefined && result !== data.idealWeight) {
        onUpdate("idealWeight", result);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.bodyConditionScore, data.idealBcs, patient.weight]);

  const filteredNutrients = requirementProfiles
    .filter(p => (p.label.toLowerCase().includes(nutrientSearch.toLowerCase()) || p.name.toLowerCase().includes(nutrientSearch.toLowerCase())) && !(data.additionalNutrientReqs || []).includes(p.id));

  const addNutrient = (profileId: string) => {
    if (!(data.additionalNutrientReqs || []).includes(profileId)) {
      onUpdate("additionalNutrientReqs", [...(data.additionalNutrientReqs || []), profileId]);
      setNutrientSearch("");
      setShowNutrientDropdown(false);
    }
  };

  const removeNutrient = (nutrient: string) => {
    onUpdate("additionalNutrientReqs", (data.additionalNutrientReqs || []).filter((n: string) => n !== nutrient));
  };

  // Combine past and current diseases
  const combinedDiseases = Array.from(new Set([
    ...(patient.diseaseHistory || []),
    ...(data.diagnosisList || [])
  ]));

  // Auto-sync RER and DER whenever inputs change (useEffect to avoid updating during render)
  const weightToUseForRer = (data.rerWeightType === "ideal" && data.idealWeight)
    ? data.idealWeight
    : patient.weight;
  const liveRer = Math.round(70 * Math.pow(weightToUseForRer, 0.75));
  const liveDer = data.rerFactor ? Math.round(liveRer * data.rerFactor) : undefined;

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (data.rer !== liveRer) onUpdate("rer", liveRer);
    const newDer = data.rerFactor ? Math.round(liveRer * data.rerFactor) : undefined;
    if (data.der !== newDer) onUpdate("der", newDer);
  }, [weightToUseForRer, data.rerFactor]);

  return (
    <div className="space-y-6">

      {/* ══ Section 1: Nutrient Requirement ══ */}
      <div>
        <h3 className="text-base font-semibold text-[#172B4D] mb-1">
          Nutrient Requirement
        </h3>
        <p className="text-[#5E6C84] text-xs">Dietary requirements and feeding guidelines</p>
      </div>

      {/* Disease Summary Panel */}
      {combinedDiseases.length > 0 && (
        <div className="bg-[#FFF0B3] border border-[#FFAB00] rounded p-3">
          <p className="text-xs font-semibold text-[#172B4D] mb-2 flex items-center gap-1.5 border-b border-[#FFECA1] pb-1.5">
            Patient Disease History & Diagnosis
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {combinedDiseases.map((d, i) => (
              <span key={i} className="inline-flex items-center px-2 py-1 bg-white text-[#FF8B00] text-[11px] font-bold rounded shadow-sm border border-[#FFE380]">
                {d}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Cross-section + AAFCO */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-semibold text-[#172B4D] mb-2">
            Cross-section Method
          </label>
          <div className="space-y-2">
            <label className={`flex items-center gap-2 text-sm text-[#172B4D] ${isReadOnly ? 'opacity-70' : 'cursor-pointer'}`}>
              <input
                type="radio"
                name="crossSectionMethod"
                value="MinMostFit"
                checked={data.crossSectionMethod === "MinMostFit"}
                onChange={(e) => onUpdate("crossSectionMethod", e.target.value)}
                disabled={isReadOnly}
                className="text-[#0052CC] focus:ring-[#0052CC]"
              />
              MinMostFit
            </label>
            <label className={`flex items-center gap-2 text-sm text-[#172B4D] ${isReadOnly ? 'opacity-70' : 'cursor-pointer'}`}>
              <input
                type="radio"
                name="crossSectionMethod"
                value="MinLowest"
                checked={data.crossSectionMethod === "MinLowest"}
                onChange={(e) => onUpdate("crossSectionMethod", e.target.value)}
                disabled={isReadOnly}
                className="text-[#0052CC] focus:ring-[#0052CC]"
              />
              MinLowest
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#172B4D] mb-2">
            AAFCO Nutrient Requirement
          </label>
          <select
            value={data.aafcoStandard || ""}
            onChange={(e) => onUpdate("aafcoStandard", e.target.value)}
            disabled={isReadOnly}
            className={`w-full px-3 py-2 border border-[#DFE1E6] rounded text-sm text-[#172B4D] bg-white focus:outline-none focus:border-[#0052CC] ${isReadOnly ? 'bg-[#F4F5F7] cursor-not-allowed' : ''}`}
          >
            <option value="" disabled>Select standard...</option>
            {aafcoProfiles.map(p => (
              <option key={p.id} value={p.id}>{p.label || p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#172B4D] mb-2">
          Additional Nutrient Requirement
        </label>
        <div className="flex gap-2 mb-2 relative" ref={nutrientContainerRef}>
          <div className="w-full relative">
            <input
              type="text"
              value={nutrientSearch}
              onChange={(e) => {
                setNutrientSearch(e.target.value);
                setShowNutrientDropdown(true);
              }}
              onFocus={() => setShowNutrientDropdown(true)}
              onBlur={() => setTimeout(() => setShowNutrientDropdown(false), 200)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (filteredNutrients.length > 0) {
                    addNutrient(filteredNutrients[0].id);
                  }
                }
              }}
              disabled={isReadOnly}
              className={`w-full px-3 py-2 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm ${isReadOnly ? 'bg-[#F4F5F7] cursor-not-allowed' : ''}`}
              placeholder={isReadOnly ? "No additional requirements" : "Search or select additional requirements..."}
              autoComplete="off"
            />
            {showNutrientDropdown && filteredNutrients.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-[#DFE1E6] rounded-md shadow-lg max-h-48 overflow-y-auto">
                {filteredNutrients.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => addNutrient(p.id)}
                    className="px-3 py-2 text-xs hover:bg-[#F4F5F7] cursor-pointer text-[#172B4D]"
                  >
                    {p.label || p.name}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {(data.additionalNutrientReqs || []).length > 0 && (
          <div className="flex flex-wrap gap-2 p-2 border border-[#DFE1E6] rounded-md min-h-[40px]">
            {(data.additionalNutrientReqs || []).map((id: string, i: number) => {
              const label = findProfile(id)?.label || id;
              return (
                <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#EAE6FF] text-[#403294] text-xs font-medium rounded-full">
                  {label}
                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={() => removeNutrient(id)}
                      className="text-[#403294] hover:text-[#281b6c]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Nutritional Needs */}
      <div className="mt-4">
        <label className="block text-xs font-semibold text-[#172B4D] mb-2">Nutritional Needs</label>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'None', value: 'none' },
            { label: 'Want to lose weight', value: 'lose_weight' },
            { label: 'Want to gain weight', value: 'gain_weight' },
          ].map((opt) => {
            const isSelected = data.nutritionalNeeds === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => !isReadOnly && onUpdate("nutritionalNeeds", opt.value)}
                disabled={isReadOnly}
                className={`px-3 py-1.5 text-xs rounded-md transition-all border font-medium flex items-center gap-1.5 ${isSelected
                  ? "bg-[#DEEBFF] border-[#0052CC] text-[#0052CC] shadow-sm"
                  : "bg-white border-[#DFE1E6] text-[#5E6C84] hover:border-[#B3D4FF] hover:bg-[#F4F5F7]"
                  } ${isReadOnly ? 'cursor-default opacity-80' : ''}`}
              >
                {opt.value === 'none' && <Check className="w-3.5 h-3.5" />}
                {opt.value === 'lose_weight' && <span style={{ fontSize: 13 }}>📉</span>}
                {opt.value === 'gain_weight' && <span style={{ fontSize: 13 }}>📈</span>}
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
      {/* Stomach Size */}
      <div>
        <label className="block text-xs font-semibold text-[#172B4D] mb-2">
          Stomach Size
        </label>
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: "20 ml/kg", value: "20ml" },
            { label: "30 ml/kg", value: "30ml" },
            { label: "40 ml/kg", value: "40ml" },
          ].map((opt) => {
            const isSelected = data.stomachSize === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => !isReadOnly && onUpdate("stomachSize", opt.value)}
                disabled={isReadOnly}
                className={`px-3 py-1.5 text-xs rounded-md transition-all border font-medium ${isSelected
                  ? "bg-[#DEEBFF] border-[#0052CC] text-[#0052CC] shadow-sm"
                  : "bg-white border-[#DFE1E6] text-[#5E6C84] hover:border-[#B3D4FF] hover:bg-[#F4F5F7]"
                  } ${isReadOnly ? 'cursor-default opacity-80' : ''}`}
              >
                {opt.label}
              </button>
            );
          })}

          {/* Custom: inline toggle + input */}
          {data.stomachSize !== "custom" ? (
            <button
              type="button"
              onClick={() => !isReadOnly && onUpdate("stomachSize", "custom")}
              disabled={isReadOnly}
              className={`px-3 py-1.5 text-xs rounded-md transition-all border font-medium bg-white border-[#DFE1E6] text-[#5E6C84] hover:border-[#B3D4FF] hover:bg-[#F4F5F7] ${isReadOnly ? 'hidden' : ''}`}
            >
              Custom…
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2 py-1 border border-[#0052CC] bg-[#DEEBFF] rounded-md">
              <input
                type="number"
                min="1"
                step="1"
                autoFocus
                value={data.stomachSizeCustom || ""}
                onChange={(e) => onUpdate("stomachSizeCustom", parseFloat(e.target.value) || undefined)}
                disabled={isReadOnly}
                className={`w-16 text-xs font-semibold text-[#0052CC] bg-transparent border-none outline-none text-center ${isReadOnly ? 'cursor-default' : ''}`}
                placeholder="—"
              />
              <span className="text-xs font-medium text-[#0052CC]">ml/kg</span>
              <button
                type="button"
                onClick={() => { onUpdate("stomachSize", undefined); onUpdate("stomachSizeCustom", undefined); }}
                className={`text-[#0052CC] hover:text-[#0747A6] ml-0.5 leading-none ${isReadOnly ? 'hidden' : ''}`}
                title="Clear custom"
              >
                ×
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Dietary History */}
      <div className="border-t border-[#DFE1E6] pt-6 mt-4 space-y-6">
        <div>
          <h3 className="text-base font-semibold text-[#172B4D] mb-1">
            Dietary History
          </h3>
          <p className="text-[#5E6C84] text-xs">Select food allergies and avoidances</p>
        </div>
        {/* Food Allergies */}
        <div>
          <label className="block text-xs font-semibold text-[#172B4D] mb-2">
            Food Allergies
          </label>
          <div className="flex flex-wrap gap-2">
            {["None", "Pork", "Beef", "Chicken", "Fish", "Duck", "Sheep"].map((item) => {
              const selectedAllergies = data.foodAllergies || [];
              const isSelected = selectedAllergies.includes(item.toLowerCase());
              const isNone = item.toLowerCase() === "none";

              const handleSelect = () => {
                if (isNone) {
                  onUpdate("foodAllergies", ["none"]);
                } else {
                  let nextSelected = selectedAllergies.filter((a: string) => a !== "none");
                  if (isSelected) {
                    nextSelected = nextSelected.filter((a: string) => a !== item.toLowerCase());
                  } else {
                    nextSelected.push(item.toLowerCase());
                  }
                  onUpdate("foodAllergies", nextSelected.length > 0 ? nextSelected : []);
                }
              };

              const EMOJI: Record<string, string> = { none: '✓', pork: '🐷', beef: '🐄', chicken: '🐔', fish: '🐟', duck: '🦆', sheep: '🐑' };

              return (
                <button
                  key={item}
                  type="button"
                  onClick={handleSelect}
                  className={`px-3 py-1.5 text-xs rounded-md transition-all border font-medium flex items-center gap-1.5 ${isSelected
                    ? "bg-[#DEEBFF] border-[#0052CC] text-[#0052CC] shadow-sm"
                    : "bg-white border-[#DFE1E6] text-[#5E6C84] hover:border-[#B3D4FF] hover:bg-[#F4F5F7]"
                    }`}
                >
                  <span style={{ fontSize: '13px', filter: isNone ? 'none' : isSelected ? 'none' : 'grayscale(1)' }}>
                    {EMOJI[item.toLowerCase()] ?? '🍖'}
                  </span>
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Food Avoidances */}
        <div>
          <label className="block text-xs font-semibold text-[#172B4D] mb-2">
            Food Avoidances
          </label>
          <div className="flex flex-wrap gap-2">
            {["None", "Pork", "Beef", "Chicken", "Fish", "Duck", "Sheep"].map((item) => {
              const selectedAvoidances = data.foodAvoidances || [];
              const isSelected = selectedAvoidances.includes(item.toLowerCase());
              const isNone = item.toLowerCase() === "none";

              const handleSelect = () => {
                if (isNone) {
                  onUpdate("foodAvoidances", ["none"]);
                } else {
                  let nextSelected = selectedAvoidances.filter((a: string) => a !== "none");
                  if (isSelected) {
                    nextSelected = nextSelected.filter((a: string) => a !== item.toLowerCase());
                  } else {
                    nextSelected.push(item.toLowerCase());
                  }
                  onUpdate("foodAvoidances", nextSelected.length > 0 ? nextSelected : []);
                }
              };

              const EMOJI2: Record<string, string> = { none: '✓', pork: '🐷', beef: '🐄', chicken: '🐔', fish: '🐟', duck: '🦆', sheep: '🐑' };

              return (
                <button
                  key={item}
                  type="button"
                  onClick={handleSelect}
                  className={`px-3 py-1.5 text-xs rounded-md transition-all border font-medium flex items-center gap-1.5 ${isSelected
                    ? "bg-[#DEEBFF] border-[#0052CC] text-[#0052CC] shadow-sm"
                    : "bg-white border-[#DFE1E6] text-[#5E6C84] hover:border-[#B3D4FF] hover:bg-[#F4F5F7]"
                    }`}
                >
                  <span style={{ fontSize: '13px', filter: isNone ? 'none' : isSelected ? 'none' : 'grayscale(1)' }}>
                    {EMOJI2[item.toLowerCase()] ?? '🍖'}
                  </span>
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {/* Current Food History */}
      <div>
        <p className="text-xs font-semibold text-[#172B4D] mb-3">Current Regular Food</p>
        <FoodHistoryTable
          items={data.currentFoodHistory || []}
          onChange={(items) => onUpdate("currentFoodHistory", items)}
          isReadOnly={isReadOnly}
        />
      </div>

      {/* Snack History */}
      <div >
        <p className="text-xs font-semibold text-[#172B4D] mb-3">Snacks / Treats</p>
        <FoodHistoryTable
          items={data.snackHistory || []}
          onChange={(items) => onUpdate("snackHistory", items)}
          isReadOnly={isReadOnly}
        />
      </div>
      {/* ══ Section 2: Energy Calculator ══ */}
      <div className="border-t border-[#DFE1E6] pt-6">
        <h3 className="text-base font-semibold text-[#172B4D] mb-1">Energy Calculator</h3>
        <p className="text-[#5E6C84] text-xs">RER and DER — auto-calculated as you type</p>
      </div>

      {/* Unified Energy Calculator Card */}
      {(() => {
        const weightToUse = (data.rerWeightType === "ideal" && data.idealWeight)
          ? data.idealWeight : patient.weight;
        const liveRer = Math.round(70 * Math.pow(weightToUse, 0.75));

        return (
          <div className="border border-[#DFE1E6] rounded-lg overflow-hidden">

            {/* Row 1 — BCS inputs */}
            <div className="grid grid-cols-2 divide-x divide-[#DFE1E6]">
              {/* Ideal BCS */}
              <div className="px-4 py-3 space-y-1.5">
                <label className="block text-[11px] font-semibold text-[#5E6C84] uppercase tracking-wide">
                  Ideal BCS <span className="normal-case font-normal">(1–9)</span>
                </label>
                <input
                  type="number"
                  min="1" max="9" step="1"
                  value={data.idealBcs || ""}
                  onChange={(e) => {
                    let val = parseInt(e.target.value);
                    if (val > 9) val = 9;
                    if (val < 1) val = 1;
                    onUpdate("idealBcs", isNaN(val) ? undefined : val);
                  }}
                  disabled={isReadOnly}
                  className={`w-full px-3 py-2 border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm bg-white ${isReadOnly ? 'bg-[#F4F5F7] cursor-not-allowed' : ''}`}
                  placeholder="e.g. 5"
                />
                <p className="text-[10px] text-[#5E6C84]">
                  Current BCS: <strong className="text-[#172B4D]">{data.bodyConditionScore || "—"}</strong>
                </p>
              </div>

              {/* Ideal Weight (auto) */}
              <div className="px-4 py-3 space-y-1.5">
                <label className="block text-[11px] font-semibold text-[#5E6C84] uppercase tracking-wide">
                  Ideal Weight
                </label>
                <div className={`flex items-center gap-2 h-9 px-3 rounded border text-sm font-semibold ${data.idealWeight
                  ? "bg-[#F6FFED] border-[#B7EB8F] text-[#389E0D]"
                  : "bg-[#F4F5F7] border-[#DFE1E6] text-[#97A0AF]"
                  }`}>
                  {data.idealWeight
                    ? <>{data.idealWeight} <span className="font-normal text-[#5E6C84] text-xs ml-0.5">kg</span></>
                    : <span className="text-xs font-normal italic">{data.bodyConditionScore && data.idealBcs ? "Calculating…" : "Enter Ideal BCS"}</span>
                  }
                </div>
                <p className="text-[10px] text-[#5E6C84]">
                  Auto-calculated · Current: <strong className="text-[#172B4D]">{patient.weight} kg</strong>
                </p>
              </div>
            </div>

            <div className="border-t border-[#DFE1E6]" />

            {/* Row 2 — Weight selector + RER */}
            <div className="grid grid-cols-2 divide-x divide-[#DFE1E6]">
              {/* Weight selector */}
              <div className="px-4 py-3 space-y-2">
                <label className="block text-[11px] font-semibold text-[#5E6C84] uppercase tracking-wide">
                  Weight for RER
                </label>
                <div className="flex flex-col gap-1.5">
                  {[
                    { label: "Current Weight", sub: `${patient.weight} kg`, value: "current" },
                    { label: "Ideal Weight", sub: data.idealWeight ? `${data.idealWeight} kg` : "not set", value: "ideal" },
                  ].map((opt) => {
                    const isSelected = (data.rerWeightType ?? "current") === opt.value;
                    const isDisabled = opt.value === "ideal" && !data.idealWeight;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => onUpdate("rerWeightType", opt.value)}
                        className={`flex items-center justify-between px-3 py-1.5 text-xs rounded border transition-all ${isDisabled
                          ? "bg-[#F4F5F7] border-[#DFE1E6] text-[#97A0AF] cursor-not-allowed"
                          : isSelected
                            ? "bg-[#EBF3FF] border-[#0052CC] text-[#0052CC]"
                            : "bg-white border-[#DFE1E6] text-[#5E6C84] hover:border-[#B3D4FF]"
                          }`}
                      >
                        <span className="font-medium">{opt.label}</span>
                        <span className={`font-bold text-[11px] ${isSelected ? "text-[#0052CC]" : isDisabled ? "text-[#97A0AF]" : "text-[#172B4D]"}`}>
                          {opt.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RER result */}
              <div className="px-4 py-3 flex flex-col justify-center">
                <label className="block text-[11px] font-semibold text-[#5E6C84] uppercase tracking-wide">
                  RER <span className="normal-case font-normal font-mono">(70 × {weightToUse}^0.75)</span>
                </label>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-[#0052CC]">{liveRer}</span>
                  <span className="text-xs text-[#5E6C84]">kcal / day</span>
                </div>
                <p className="text-[10px] text-[#5E6C84] mt-1">Resting Energy Requirement</p>
              </div>
            </div>

            <div className="border-t border-[#DFE1E6]" />

            {/* Row 3 — Factor + DER */}
            <div className="grid grid-cols-2 divide-x divide-[#DFE1E6]">
              {/* Factor input */}
              <div className="px-4 py-3 space-y-1.5">
                <label className="block text-[11px] font-semibold text-[#5E6C84] uppercase tracking-wide">
                  Factor <span className="normal-case font-normal">(DER = RER × Factor, typical 1.2–2.0)</span>
                </label>
                <input
                  type="number"
                  min="0.1" max="5" step="0.1"
                  value={data.rerFactor || ""}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    const factor = isNaN(val) ? undefined : val;
                    onUpdate("rerFactor", factor);
                    onUpdate("der", factor && factor > 0 ? Math.round(liveRer * factor) : undefined);
                  }}
                  disabled={isReadOnly}
                  className={`w-full px-3 py-2 border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm bg-white ${isReadOnly ? 'bg-[#F4F5F7] cursor-not-allowed' : ''}`}
                  placeholder="e.g. 1.6"
                />
                <p className="text-[10px] text-[#5E6C84]">Illness / activity multiplier</p>
              </div>

              {/* DER result */}
              <div className="px-4 py-3 flex flex-col justify-center">
                <label className="block text-[11px] font-semibold text-[#5E6C84] uppercase tracking-wide mb-2">
                  DER <span className="normal-case font-normal">(Daily Energy Requirement)</span>
                </label>
                {data.rerFactor ? (
                  <>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-bold text-[#00875A]">{data.der ?? "—"}</span>
                      <span className="text-xs text-[#5E6C84]">kcal / day</span>
                    </div>
                    <p className="text-[10px] text-[#5E6C84] mt-1">
                      = {liveRer} × {data.rerFactor}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-[#97A0AF] italic">Enter factor to calculate</p>
                )}
              </div>
            </div>

          </div>
        );
      })()}
    </div>
  );
}

// FoodHistoryTable: reusable component for current food / snacks entry
function FoodHistoryTable({
  items,
  onChange,
  isReadOnly = false,
}: {
  items: FoodHistoryItem[];
  onChange: (items: FoodHistoryItem[]) => void;
  isReadOnly?: boolean;
}) {
  const emptyItem = (): FoodHistoryItem => ({ name: '', amountPerDay: '', unit: 'g', protein: undefined, fat: undefined, carbs: undefined, calories: undefined, notes: '' });

  const updateItem = (idx: number, field: keyof FoodHistoryItem, value: any) => {
    const next = items.map((it, i) => i === idx ? { ...it, [field]: value } : it);
    onChange(next);
  };

  const addRow = () => onChange([...items, emptyItem()]);
  const removeRow = (idx: number) => onChange(items.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#F4F5F7] text-[#5E6C84]">
                {['Food Name', 'Amount/Day', 'Unit', 'Protein(g)', 'Fat(g)', 'Carbs(g)', 'Kcal', 'Notes', ''].map(h => (
                  <th key={h} className="px-2 py-1.5 text-left font-semibold border border-[#DFE1E6] whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((it, idx) => (
                <tr key={idx} className="bg-white hover:bg-[#F4F5F7] transition-colors">
                  <td className="border border-[#DFE1E6] px-1 py-1">
                    <input value={it.name} onChange={e => updateItem(idx, 'name', e.target.value)} className="w-32 px-2 py-1 text-xs border-none focus:ring-1 focus:ring-[#0052CC] rounded bg-transparent" placeholder="e.g. Royal Canin" />
                  </td>
                  <td className="border border-[#DFE1E6] px-1 py-1">
                    <input value={it.amountPerDay || ''} onChange={e => updateItem(idx, 'amountPerDay', e.target.value)} className="w-20 px-2 py-1 text-xs border-none focus:ring-1 focus:ring-[#0052CC] rounded bg-transparent" placeholder="e.g. 200" />
                  </td>
                  <td className="border border-[#DFE1E6] px-1 py-1">
                    <select value={it.unit || 'g'} onChange={e => updateItem(idx, 'unit', e.target.value)} className="w-16 px-1 py-1 text-xs border-none bg-transparent focus:ring-1 focus:ring-[#0052CC] rounded">
                      {['g', 'kg', 'cup', 'can', 'ml', 'tablet'].map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </td>
                  <td className="border border-[#DFE1E6] px-1 py-1">
                    <input type="number" value={it.protein ?? ''} onChange={e => updateItem(idx, 'protein', parseFloat(e.target.value) || undefined)} className="w-16 px-2 py-1 text-xs border-none focus:ring-1 focus:ring-[#0052CC] rounded bg-transparent" placeholder="-" />
                  </td>
                  <td className="border border-[#DFE1E6] px-1 py-1">
                    <input type="number" value={it.fat ?? ''} onChange={e => updateItem(idx, 'fat', parseFloat(e.target.value) || undefined)} className="w-16 px-2 py-1 text-xs border-none focus:ring-1 focus:ring-[#0052CC] rounded bg-transparent" placeholder="-" />
                  </td>
                  <td className="border border-[#DFE1E6] px-1 py-1">
                    <input type="number" value={it.carbs ?? ''} onChange={e => updateItem(idx, 'carbs', parseFloat(e.target.value) || undefined)} className="w-16 px-2 py-1 text-xs border-none focus:ring-1 focus:ring-[#0052CC] rounded bg-transparent" placeholder="-" />
                  </td>
                  <td className="border border-[#DFE1E6] px-1 py-1">
                    <input type="number" value={it.calories ?? ''} onChange={e => updateItem(idx, 'calories', parseFloat(e.target.value) || undefined)} className="w-16 px-2 py-1 text-xs border-none focus:ring-1 focus:ring-[#0052CC] rounded bg-transparent" placeholder="-" />
                  </td>
                  <td className="border border-[#DFE1E6] px-1 py-1">
                    <input value={it.notes || ''} onChange={e => updateItem(idx, 'notes', e.target.value)} className="w-28 px-2 py-1 text-xs border-none focus:ring-1 focus:ring-[#0052CC] rounded bg-transparent" placeholder="notes..." />
                  </td>
                  <td className="border border-[#DFE1E6] px-1 py-1 text-center">
                    <button type="button" onClick={() => removeRow(idx)} className="text-[#5E6C84] hover:text-[#DE350B]">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <button
        type="button"
        onClick={addRow}
        className="flex items-center gap-1.5 text-xs font-semibold text-[#0052CC] hover:text-[#0747A6] transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
        Add item
      </button>
    </div>
  );
}

// Step 3: Personalized Nutrient Profile
function Step3NutrientProfile({
  data,
  onUpdate,
  patient,
  isReadOnly = false,
}: {
  data: TreatmentData;
  onUpdate: (field: keyof TreatmentData, value: any) => void;
  patient: Patient;
  isReadOnly?: boolean;
}) {
  const [nutrients, setNutrients] = useState<MergedNutrient[]>(data.personalizedNutrients || []);
  const [sources, setSources] = useState<string[]>([]);

  const selectedIds = [data.aafcoStandard, ...(data.additionalNutrientReqs || [])].filter(Boolean) as string[];
  const sourceKey = selectedIds.sort().join(',');
  const lastSourceKey = useRef(sourceKey);

  const handleReset = () => {
    const profiles = selectedIds.map(id => findProfile(id)).filter((p): p is NonNullable<typeof p> => !!p);
    const merged = mergeProfiles(profiles);
    setNutrients(merged);
    setSources(profiles.map(p => p.label || p.name));
    onUpdate("personalizedNutrients", merged);
  };

  useEffect(() => {
    if (sourceKey !== lastSourceKey.current || !data.personalizedNutrients || data.personalizedNutrients.length === 0) {
      lastSourceKey.current = sourceKey;
      handleReset();
    } else if (data.personalizedNutrients) {
      setNutrients(data.personalizedNutrients);
      const profiles = selectedIds.map(id => findProfile(id)).filter((p): p is NonNullable<typeof p> => !!p);
      setSources(profiles.map(p => p.label || p.name));
    }
  }, [sourceKey, data.personalizedNutrients]);

  const handleUpdateRow = (idx: number, field: keyof MergedNutrient, value: any) => {
    const next = [...nutrients];
    next[idx] = { ...next[idx], [field]: value };
    if (field === 'min' || field === 'max') {
      next[idx].isConflict = next[idx].min > next[idx].max;
    }
    setNutrients(next);
    onUpdate("personalizedNutrients", next);
  };

  const groupedNutrients = NUTRIENT_TYPE_ORDER.reduce((acc, type) => {
    const items = nutrients.filter(n => n.type === type);
    if (items.length > 0) acc[type] = items;
    return acc;
  }, {} as Record<string, MergedNutrient[]>);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#172B4D] mb-1">
            Personalize Nutrient Requirement
          </h3>
          <p className="text-[#5E6C84] text-xs">
            Review and adjust merged nutrient ranges based on selected standards.
          </p>
        </div>
        <button
          onClick={() => !isReadOnly && handleReset()}
          disabled={isReadOnly}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#5E6C84] bg-white border border-[#DFE1E6] rounded hover:bg-[#F4F5F7] transition-colors ${isReadOnly ? 'opacity-50 cursor-default' : ''}`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Defaults
        </button>
      </div>

      {sources.length > 0 && (
        <div className="bg-[#EBF3FF] border border-[#B3D4FF] rounded p-3">
          <p className="text-[11px] font-semibold text-[#0052CC] mb-2 flex items-center gap-1.5 uppercase tracking-wide">
            <Info className="w-3.5 h-3.5" /> Merged from {sources.length} sources:
          </p>
          <div className="flex flex-wrap gap-2">
            {sources.map(s => (
              <span key={s} className="px-2 py-1 bg-white border border-[#B3D4FF] text-[#0052CC] text-[11px] font-semibold rounded shadow-sm">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {nutrients.length === 0 ? (
        <div className="text-center py-8 bg-[#FAFBFC] border border-dashed border-[#DFE1E6] rounded">
          <p className="text-sm text-[#5E6C84]">No nutrient data available. Go back step 2 to select standards.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {NUTRIENT_TYPE_ORDER.map(type => {
            const items = groupedNutrients[type];
            if (!items) return null;

            return (
              <div key={type} className="border border-[#DFE1E6] rounded overflow-hidden">
                <div className="bg-[#F4F5F7] px-3 py-2 border-b border-[#DFE1E6]">
                  <h4 className="text-[11px] font-bold text-[#172B4D] uppercase tracking-wide">
                    {NUTRIENT_TYPE_LABELS[type]}
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-white border-b border-[#DFE1E6] text-[#5E6C84]">
                        <th className="px-3 py-2 text-center font-semibold w-8">Use</th>
                        <th className="px-3 py-2 text-left font-semibold">Nutrient</th>
                        <th className="px-3 py-2 text-left font-semibold w-20">Unit</th>
                        <th className="px-3 py-2 text-left font-semibold w-28">Min</th>
                        <th className="px-3 py-2 text-left font-semibold w-28">Max</th>
                        <th className="px-3 py-2 text-center font-semibold w-16">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFE1E6]">
                      {items.map(item => {
                        const globalIndex = nutrients.findIndex(n => n.nutrientName === item.nutrientName);
                        const isEdited = item.min !== item.originalMin || item.max !== item.originalMax;
                        return (
                          <tr key={item.nutrientName} className={`bg-white hover:bg-[#FAFBFC] transition-colors ${item.isConflict ? "bg-[#FFF4F2]" : ""}`}>
                            <td className="px-3 py-2 text-center align-middle">
                              <input
                                type="checkbox"
                                checked={item.isSelected !== false}
                                onChange={(e) => !isReadOnly && handleUpdateRow(globalIndex, "isSelected", e.target.checked)}
                                disabled={isReadOnly}
                                className={`w-3.5 h-3.5 rounded border-[#DFE1E6] text-[#0052CC] focus:ring-[#0052CC] ${isReadOnly ? 'cursor-default' : 'cursor-pointer'}`}
                              />
                            </td>
                            <td className={`px-3 py-2 font-medium align-middle ${item.isSelected === false ? "text-[#97A0AF] line-through" : "text-[#172B4D]"}`}>
                              {item.nutrientName}
                            </td>
                            <td className={`px-3 py-2 align-middle ${item.isSelected === false ? "text-[#97A0AF]" : "text-[#5E6C84]"}`}>{item.unit}</td>
                            <td className="px-3 py-1.5 align-middle">
                              <input
                                type="number"
                                value={item.min}
                                disabled={item.isSelected === false || isReadOnly}
                                onChange={(e) => handleUpdateRow(globalIndex, "min", parseFloat(e.target.value) || 0)}
                                className={`w-full px-2 py-1.5 text-xs border rounded focus:outline-none focus:ring-1 disabled:bg-[#F4F5F7] disabled:text-[#97A0AF] ${isEdited ? "border-[#0052CC] bg-[#EBF3FF] focus:border-[#0052CC] focus:ring-[#0052CC]" : "border-[#DFE1E6] focus:border-[#0052CC] focus:ring-[#0052CC]"} ${isReadOnly ? 'cursor-default' : ''}`}
                              />
                            </td>
                            <td className="px-3 py-1.5 align-middle">
                              <div className="relative">
                                <input
                                  type="number"
                                  value={item.max === 999999 ? "" : item.max}
                                  placeholder="∞"
                                  disabled={item.isSelected === false || isReadOnly}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    handleUpdateRow(globalIndex, "max", val === "" ? 999999 : (parseFloat(val) || 0));
                                  }}
                                  className={`w-full px-2 py-1.5 text-xs border rounded focus:outline-none focus:ring-1 disabled:bg-[#F4F5F7] disabled:text-[#97A0AF] ${isEdited ? "border-[#0052CC] bg-[#EBF3FF] focus:border-[#0052CC] focus:ring-[#0052CC]" : "border-[#DFE1E6] focus:border-[#0052CC] focus:ring-[#0052CC]"} ${isReadOnly ? 'cursor-default' : ''}`}
                                />
                                {item.max === 999999 && (
                                  <span className="absolute right-2 top-2 text-[10px] text-[#97A0AF] pointer-events-none">No limit</span>
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-2 text-center align-middle">
                              {item.isConflict && item.isSelected !== false ? (
                                <div className="flex justify-center text-[#DE350B]" title="Conflict: Min > Max">
                                  <AlertTriangle className="w-4 h-4" />
                                </div>
                              ) : isEdited ? (
                                <span className="text-[10px] font-semibold text-[#0052CC] bg-[#EBF3FF] px-1.5 py-0.5 rounded border border-[#B3D4FF]">Edited</span>
                              ) : (
                                <span className="text-[10px] text-[#5E6C84]">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Step 4: Product Matching (formerly Food Formula)
function Step4ProductMatching({
  data,
  onUpdate,
  isReadOnly = false,
  patient,
}: {
  data: TreatmentData;
  onUpdate: (field: keyof TreatmentData, value: any) => void;
  isReadOnly?: boolean;
  patient: Patient;
}) {
  const [ingredients, setIngredients] = useState<
    Array<{ name: string; amount: number; unit: string }>
  >(data.ingredients || []);

  const [selectedTab, setSelectedTab] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(false);
  const [homecookedRecipes, setHomecookedRecipes] = useState<RecipeMatchResponse[]>([]);
  const [uniqueCompositions, setUniqueCompositions] = useState<string[]>([]);

  // Derived state
  const compositionTabs = ["all", ...uniqueCompositions];

  const filteredFormulas =
    selectedTab === "all"
      ? homecookedRecipes
      : homecookedRecipes.filter((f) => f.compositions.includes(selectedTab));

  const selectedFormulas: SelectedFormulaConfig[] = data.selectedFormulas || [];

  const handleToggleFormula = (recipeId: string) => {
    const isSelected = selectedFormulas.some(f => f.recipeId === recipeId);
    let newSelectedFormulas;
    if (isSelected) {
      newSelectedFormulas = selectedFormulas.filter(f => f.recipeId !== recipeId);
    } else {
      const formulaData = homecookedRecipes.find((f) => f.recipeId === recipeId);
      const initialIngredients = formulaData ? formulaData.ingredients.map(ing => ({
        name: ing.rawmatName,
        amount: ing.percentAmount,
        unit: "%"
      })) : [];

      newSelectedFormulas = [
        ...selectedFormulas,
        {
          recipeId,
          packagingType: 'homecooked',
          showAllChemicals: false,
          activeTab: 'chemical',
          ingredients: initialIngredients,
          daysToMake: 1,
          mealsPerDay: 2,
          metabolizableEnergy: 1250, // mock initial value
          gramsPerDay: 350, // mock initial value
          recipeNutrients: formulaData ? JSON.parse(JSON.stringify(formulaData.recipeNutrients)) : [],
          matchPercentage: formulaData ? formulaData.matchPercentage : 0
        } as SelectedFormulaConfig
      ];
    }
    onUpdate("selectedFormulas", newSelectedFormulas);
  };

  const handleUpdateFormulaConfig = (recipeId: string, field: keyof SelectedFormulaConfig, value: any) => {
    const newSelectedFormulas = selectedFormulas.map(f =>
      f.recipeId === recipeId ? { ...f, [field]: value } : f
    );
    onUpdate("selectedFormulas", newSelectedFormulas);
  };

  const handleApplyMockCalculation = (recipeId: string, updatedIngredients: FormulaIngredient[]) => {
    const newSelectedFormulas = [...selectedFormulas];
    const formulaIndex = newSelectedFormulas.findIndex(f => f.recipeId === recipeId);
    if (formulaIndex === -1) return;

    const formula = newSelectedFormulas[formulaIndex];

    // Simulate updating Match Percentage and Chemical Composition based on ingredients
    const newMatchPercentage = Math.floor(Math.random() * (99 - 80 + 1) + 80); // random 80-99%
    const updatedNutrients = formula.recipeNutrients.map(nut => {
      // randomly shift FM slightly by +/- 5% to show reactivity
      const shift = nut.percentFm * 0.05 * (Math.random() > 0.5 ? 1 : -1);
      const newFm = Math.max(0, nut.percentFm + shift);
      return {
        ...nut,
        percentFm: newFm,
        isInRange: newFm >= nut.min && newFm <= nut.max
      };
    });

    newSelectedFormulas[formulaIndex] = {
      ...formula,
      ingredients: updatedIngredients,
      matchPercentage: newMatchPercentage,
      recipeNutrients: updatedNutrients,
      // also mock update calories based on number of ingredients just to show change
      metabolizableEnergy: Math.floor(1000 + (updatedIngredients.length * 50) + (Math.random() * 100)),
      gramsPerDay: Math.floor(300 + (updatedIngredients.length * 15))
    };

    onUpdate("selectedFormulas", newSelectedFormulas);
  };

  // Fetch from backend
  useEffect(() => {
    if (data.foodType === "homecooked" && data.personalizedNutrients) {
      const NUTRIENT_NAME_MAPPING: Record<string, string> = {
        "Water": "Moisture",
        "CrudeProtein": "Crude protein",
        "CrudeFat": "Crude fat",
        "Ash": "Crude ash",
        "CrudeFiber": "Crude fiber",
        "Linoleic acid": "Linoleic acid (Omega-6)",
        "ALA": "ALA (Omega-3)",
        "EPA": "EPA (Omega-3)",
        "DHA": "DHA (Omega-3)",
        "Total Omega-3": "Omega-3",
        "Ca/Pratio": "Ca/P Ratio",
        "VitaminA": "Vitamin A",
        "VitaminD": "Vitamin D",
        "VitaminE": "Vitamin E",
        "VitaminK": "Vitamin K",
        "VitaminC": "Vitamin C",
        "Thiamine": "Thiamine (B1)",
        "Riboflavin": "Riboflavin (B2)",
        "Niacin": "Niacin (B3)",
        "Pantothenic acid": "Pantothenic acid (B5)",
        "Pyridoxine": "Pyridoxine (B6)",
        "Folic acid": "Folic acid (B9)",
        "Vitamin B12": "Cobalamin (B12)",
        "Biotin": "Biotin (B7,H)",
      };

      const body = JSON.stringify({
        petNutrition: {
          nutrients: data.personalizedNutrients.map((n: any) => ({
            nutrientName: NUTRIENT_NAME_MAPPING[n.nutrientName] || n.nutrientName,
            unit: n.unit,
            type: n.type,
            min: n.min,
            max: n.max,
          })),
        },
        petRequirement: {
          allergic: data.foodAllergies || [],
          foodsToAvoid: data.foodAvoidances || [],
        },
      })
      console.log(body);
      setIsLoading(true);
      // Mocking the backend response for UX/UI design testing
      setTimeout(() => {
        const mockRespData = {
          data: {
            uniqueCompositions: ["chicken", "beef", "fish"],
            matchingRecipes: [
              {
                recipeId: "mock-recipe-1",
                recipeName: "Premium Chicken & Rice Core",
                compositions: ["chicken"],
                matchPercentage: 98,
                ingredients: [
                  { rawmatId: "raw1", rawmatName: "Fresh Chicken Breast", percentAmount: 55, unit: "g" },
                  { rawmatId: "raw2", rawmatName: "Brown Rice", percentAmount: 25, unit: "g" },
                  { rawmatId: "raw3", rawmatName: "Carrots", percentAmount: 10, unit: "g" },
                  { rawmatId: "raw4", rawmatName: "Chicken Liver", percentAmount: 5, unit: "g" },
                  { rawmatId: "raw5", rawmatName: "Fish Oil", percentAmount: 5, unit: "g" }
                ],
                recipeNutrients: [
                  { nutrientName: "Crude protein", unit: "%", percentFm: 18.5, percentDm: 45.1, min: 18, max: 999999, isInRange: true },
                  { nutrientName: "Crude fat", unit: "%", percentFm: 5.2, percentDm: 12.3, min: 5, max: 999999, isInRange: true },
                  { nutrientName: "Calcium", unit: "%", percentFm: 1.2, percentDm: 2.5, min: 1, max: 2.5, isInRange: true },
                  { nutrientName: "Phosphorus", unit: "%", percentFm: 0.9, percentDm: 1.8, min: 0.8, max: 1.6, isInRange: false }
                ]
              },
              {
                recipeId: "mock-recipe-2",
                recipeName: "Hypoallergenic Beef & Sweet Potato",
                compositions: ["beef"],
                matchPercentage: 85,
                ingredients: [
                  { rawmatId: "raw6", rawmatName: "Lean Beef", percentAmount: 60, unit: "g" },
                  { rawmatId: "raw7", rawmatName: "Sweet Potato", percentAmount: 30, unit: "g" },
                  { rawmatId: "raw8", rawmatName: "Spinach", percentAmount: 10, unit: "g" }
                ],
                recipeNutrients: [
                  { nutrientName: "Crude protein", unit: "%", percentFm: 22.1, percentDm: 50.2, min: 18, max: 999999, isInRange: true },
                  { nutrientName: "Crude fat", unit: "%", percentFm: 8.4, percentDm: 18.7, min: 5, max: 999999, isInRange: true },
                  { nutrientName: "Calcium", unit: "%", percentFm: 1.0, percentDm: 2.1, min: 1, max: 2.5, isInRange: true }
                ]
              },
              {
                recipeId: "mock-recipe-3",
                recipeName: "Salmon & Peas Sensitive Skin",
                compositions: ["fish"],
                matchPercentage: 92,
                ingredients: [
                  { rawmatId: "raw9", rawmatName: "Wild Salmon", percentAmount: 50, unit: "g" },
                  { rawmatId: "raw10", rawmatName: "Peas", percentAmount: 35, unit: "g" },
                  { rawmatId: "raw11", rawmatName: "Flaxseed", percentAmount: 15, unit: "g" }
                ],
                recipeNutrients: [
                  { nutrientName: "Crude protein", unit: "%", percentFm: 19.5, percentDm: 40.5, min: 18, max: 999999, isInRange: true },
                  { nutrientName: "Crude fat", unit: "%", percentFm: 10.4, percentDm: 22.1, min: 5, max: 999999, isInRange: true },
                  { nutrientName: "Omega-3", unit: "%", percentFm: 2.5, percentDm: 5.0, min: 1, max: 999999, isInRange: true }
                ]
              }
            ]
          }
        };

        console.log("Mocked /match response:", mockRespData);
        setHomecookedRecipes(mockRespData.data.matchingRecipes || []);
        setUniqueCompositions(mockRespData.data.uniqueCompositions || []);
        setIsLoading(false);
      }, 1000); // simulate 1s network latency
    }
  }, [data.foodType, data.personalizedNutrients, data.foodAllergies, data.foodAvoidances]);

  const handleFormulaSelect = (formulaId: string) => {
    onUpdate("selectedFormulaId", formulaId);
    if (!formulaId) {
      setIngredients([]);
      onUpdate("ingredients", []);
    } else {
      const selected = homecookedRecipes.find((f) => f.recipeId === formulaId);
      if (selected) {
        const newIngredients = selected.ingredients.map((ing) => ({
          name: ing.rawmatName,
          amount: ing.percentAmount,
          unit: "%",
        }));
        // Removed global ingredients
      }
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-base font-semibold text-[#172B4D] mb-1">
          Product Matching
        </h3>
        <p className="text-[#5E6C84] text-xs">
          Match the personalized requirement to commercial products or create a custom formula
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#172B4D] mb-1.5">
          Food Type
        </label>
        <select
          value={data.foodType || ""}
          onChange={(e) => onUpdate("foodType", e.target.value)}
          disabled={isReadOnly}
          className="w-full px-3 py-2 border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-sm disabled:bg-[#FAFBFC] disabled:text-[#A5ADBA]"
        >
          <option value="">Select food type</option>
          <option value="homecooked">Homecooked</option>
          <option value="commercial">Commercial Feed</option>
          <option value="mixed">Mixed (Commercial + Homecooked)</option>
        </select>
      </div>

      {data.foodType === "homecooked" && (
        <div className="bg-[#FAFBFC] border border-[#DFE1E6] rounded-md p-4 space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-[#172B4D] mb-3">Select Recipe Formula</h4>
            {isLoading && <p className="text-xs text-[#5E6C84] mb-2">Loading recipes...</p>}
            {/* Tabs */}
            <div className="flex flex-wrap gap-2 mb-4 border-b border-[#DFE1E6] pb-2">
              {compositionTabs.map(tab => (
                <button
                  key={tab}
                  onClick={() => setSelectedTab(tab)}
                  disabled={isReadOnly}
                  className={`px-3 py-1.5 text-xs font-medium rounded-t-md transition-colors ${selectedTab === tab
                    ? "bg-white text-[#0052CC] border-t border-x border-[#DFE1E6] -mb-[9px] pb-[10px]"
                    : "text-[#5E6C84] hover:text-[#172B4D] hover:bg-[#EBECF0]"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  style={{ textTransform: 'capitalize' }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Formula Selection List and Configurations */}
            <div className="grid gap-4 mb-4 mt-2">
              {filteredFormulas.length === 0 ? (
                <p className="text-xs text-[#5E6C84]">No formulas found.</p>
              ) : (
                filteredFormulas.map(formula => {
                  const isSelected = selectedFormulas.some(f => f.recipeId === formula.recipeId);
                  const config = selectedFormulas.find(f => f.recipeId === formula.recipeId);

                  const filteredNutrients = config && config.showAllChemicals
                    ? config.recipeNutrients
                    : config?.recipeNutrients.filter(nut => !nut.isInRange) || [];

                  const activeTab = config?.activeTab || 'chemical';

                  return (
                    <div key={formula.recipeId} className="flex flex-col">
                      {/* Selectable ListItem */}
                      <div
                        className={`flex items-center justify-between p-3 border rounded-md cursor-pointer transition-colors ${isSelected ? "border-[#0052CC] bg-[#EBF3FF]" : "border-[#DFE1E6] bg-white hover:border-[#B3D4FF]"}`}
                        onClick={() => !isReadOnly && handleToggleFormula(formula.recipeId)}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            readOnly
                            disabled={isReadOnly}
                            className="w-4 h-4 text-[#0052CC] border-[#DFE1E6] rounded focus:ring-[#0052CC]"
                          />
                          <div>
                            <p className={`text-sm font-semibold ${isSelected ? "text-[#0052CC]" : "text-[#172B4D]"}`}>{formula.recipeName}</p>
                            <p className="text-xs text-[#5E6C84]">Match: <span className={`font-bold ${formula.matchPercentage === 100 ? 'text-[#00875A]' : formula.matchPercentage >= 80 ? 'text-[#FF991F]' : 'text-[#DE350B]'}`}>{formula.matchPercentage}%</span></p>
                          </div>
                        </div>
                      </div>

                      {/* Associated Configuration Card rendering inline below the selected item */}
                      {isSelected && config && (
                        <div className="mt-2 ml-7 pl-4 border-l-2 border-[#DFE1E6] space-y-4">
                          {/* Component 1: Analysis (Tabs) */}
                          <div className="bg-white border border-[#DFE1E6] rounded overflow-hidden">
                            <div className="flex gap-4 px-4 pt-3 border-b border-[#DFE1E6]">
                              <button
                                onClick={() => !isReadOnly && handleUpdateFormulaConfig(config.recipeId, 'activeTab', 'chemical')}
                                className={`pb-2 text-[11px] font-bold transition-all border-b-2 ${activeTab === 'chemical' ? 'text-[#0052CC] border-[#0052CC]' : 'text-[#5E6C84] border-transparent hover:text-[#172B4D]'}`}
                              >
                                Chemical Composition
                              </button>
                              <button
                                onClick={() => !isReadOnly && handleUpdateFormulaConfig(config.recipeId, 'activeTab', 'formula')}
                                className={`pb-2 text-[11px] font-bold transition-all border-b-2 ${activeTab === 'formula' ? 'text-[#0052CC] border-[#0052CC]' : 'text-[#5E6C84] border-transparent hover:text-[#172B4D]'}`}
                              >
                                Formula
                              </button>
                            </div>

                            <div className="p-4">
                              {/* Content Based on Tabs */}
                              {activeTab === 'chemical' && (
                                <div className="border border-[#DFE1E6] rounded overflow-hidden">
                                  <div className="bg-[#FAFBFC] px-3 py-2 border-b border-[#DFE1E6] flex justify-between items-center">
                                    <h6 className="text-[11px] font-bold text-[#5E6C84] uppercase tracking-wide">Chemical Composition</h6>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={config.showAllChemicals || false}
                                        onChange={(e) => handleUpdateFormulaConfig(config.recipeId, 'showAllChemicals', e.target.checked)}
                                        disabled={isReadOnly}
                                        className="rounded text-[#0052CC] focus:ring-[#0052CC] w-3 h-3"
                                      />
                                      <span className="text-[10px] text-[#5E6C84] font-semibold">Show All</span>
                                    </label>
                                  </div>
                                  <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs text-[#172B4D]">
                                      <thead>
                                        <tr className="border-b border-[#DFE1E6] bg-white">
                                          <th className="px-3 py-2 font-semibold">Nutrient</th>
                                          <th className="px-3 py-2 font-semibold text-right">FM (As-fed) %</th>
                                          <th className="px-3 py-2 font-semibold text-right">DM (Dry Matter) %</th>
                                          <th className="px-3 py-2 font-semibold text-center">Range (Min - Max)</th>
                                          <th className="px-3 py-2 font-semibold text-center">Status</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-[#F4F5F7] bg-white">
                                        {filteredNutrients.length === 0 ? (
                                          <tr>
                                            <td colSpan={5} className="px-3 py-4 text-center text-[#5E6C84] italic">All active nutrients are within target range. Toggle "Show All" to view everything.</td>
                                          </tr>
                                        ) : (
                                          filteredNutrients.map(nut => (
                                            <tr key={nut.nutrientName} className={!nut.isInRange ? "bg-[#FFF4F2]" : ""}>
                                              <td className={`px-3 py-2 ${!nut.isInRange ? "text-[#DE350B] font-medium" : "text-[#5E6C84]"}`}>{nut.nutrientName}</td>
                                              <td className="px-3 py-2 text-right font-medium">{nut.percentFm.toFixed(2)}</td>
                                              <td className="px-3 py-2 text-right font-medium text-[#0052CC]">{nut.percentDm?.toFixed(2) || '-'}</td>
                                              <td className="px-3 py-2 text-center text-[#5E6C84]">
                                                {nut.min} - {nut.max === 999999 ? '∞' : nut.max}
                                              </td>
                                              <td className="px-3 py-2 text-center">
                                                {!nut.isInRange ? (
                                                  <AlertTriangle className="w-3.5 h-3.5 text-[#DE350B] mx-auto" />
                                                ) : (
                                                  <div className="w-3.5 h-3.5 rounded-full bg-[#00875A] flex items-center justify-center mx-auto text-white">
                                                    <Check className="w-2.5 h-2.5" />
                                                  </div>
                                                )}
                                              </td>
                                            </tr>
                                          ))
                                        )}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              )}

                              {activeTab === 'formula' && (
                                <div className="border border-[#DFE1E6] rounded p-4 space-y-5 bg-white">
                                  <div>
                                    <div className="flex items-center justify-between mb-3">
                                      <h6 className="text-xs font-bold text-[#172B4D]">Ingredients ({config.ingredients.length})</h6>
                                      <div className="flex items-center gap-2">
                                        <select
                                          className="text-xs border border-[#DFE1E6] rounded px-2 py-1.5 focus:outline-none focus:border-[#0052CC]"
                                          onChange={(e) => {
                                            if (!e.target.value) return;
                                            const selectedRawmat = (rawMaterials as any)[e.target.value];
                                            const newIngs = [...config.ingredients, { name: selectedRawmat.name, amount: 0, unit: "g", isCustom: true }];
                                            handleApplyMockCalculation(config.recipeId, newIngs);
                                            e.target.value = "";
                                          }}
                                          disabled={isReadOnly}
                                        >
                                          <option value="">Add Raw Material</option>
                                          {Object.keys(rawMaterials).map(key => (
                                            <option key={key} value={key}>{rawMaterials[key].name}</option>
                                          ))}
                                        </select>
                                      </div>
                                    </div>
                                    <div className="space-y-2 max-h-64 overflow-y-auto">
                                      {config.ingredients.length === 0 ? (
                                        <p className="text-xs text-[#5E6C84] italic text-center py-4 bg-[#FAFBFC] rounded border border-dashed border-[#DFE1E6]">No ingredients added.</p>
                                      ) : (
                                        config.ingredients.map((ing, idx) => (
                                          <div key={idx} className={`flex flex-col gap-1 p-2 rounded border transition-colors ${ing.isCustom ? 'bg-[#F2FCF5] border-[#00875A]' : 'bg-[#FAFBFC] border-[#DFE1E6]'}`}>
                                            <div className="flex gap-2 items-center w-full">
                                              {ing.isCustom && <div><Sparkles className="w-3.5 h-3.5 text-[#00875A]" /></div>}
                                              <input type="text" value={ing.name} disabled={true} className="flex-1 px-2 py-1.5 border border-[#DFE1E6] rounded text-xs select-auto focus:outline-none bg-[#FAFBFC] text-[#5E6C84]" />
                                              <input
                                                type="number"
                                                value={ing.amount}
                                                onChange={(e) => {
                                                  if (!ing.isCustom) return;
                                                  const newIngs = [...config.ingredients];
                                                  newIngs[idx].amount = parseFloat(e.target.value) || 0;
                                                  handleApplyMockCalculation(config.recipeId, newIngs);
                                                }}
                                                disabled={isReadOnly || !ing.isCustom}
                                                className={`w-16 px-2 py-1.5 border border-[#DFE1E6] rounded text-xs focus:outline-none ${!ing.isCustom ? 'bg-[#FAFBFC] text-[#5E6C84]' : 'focus:border-[#0052CC]'}`}
                                              />
                                              <select
                                                value={ing.unit}
                                                onChange={(e) => {
                                                  if (!ing.isCustom) return;
                                                  const newIngs = [...config.ingredients];
                                                  newIngs[idx].unit = e.target.value;
                                                  handleApplyMockCalculation(config.recipeId, newIngs);
                                                }}
                                                disabled={isReadOnly || !ing.isCustom}
                                                className={`w-16 px-2 py-1.5 border border-[#DFE1E6] rounded text-xs bg-white focus:outline-none ${!ing.isCustom ? 'bg-[#FAFBFC] text-[#5E6C84] appearance-none' : 'focus:border-[#0052CC]'}`}
                                              >
                                                <option value="%">%</option>
                                                <option value="g">g</option>
                                                <option value="ml">ml</option>
                                              </select>
                                              {ing.isCustom && (
                                                <button onClick={() => {
                                                  const newIngs = config.ingredients.filter((_, i) => i !== idx);
                                                  handleApplyMockCalculation(config.recipeId, newIngs);
                                                }} disabled={isReadOnly} className="p-1.5 text-[#DE350B] hover:bg-[#FFEBE6] rounded transition-colors disabled:opacity-50">
                                                  <X className="w-4 h-4" />
                                                </button>
                                              )}
                                            </div>
                                            {ing.isCustom && <span className="text-[10px] ml-6 font-bold text-[#006644] uppercase tracking-wider">New Custom Ingredient</span>}
                                          </div>
                                        ))
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Component 2: Product Settings (Packaging, Targets, Save) */}
                          <div className="bg-white border border-[#DFE1E6] rounded p-4 space-y-5">
                            <div className="bg-[#F9FAFB] p-4 rounded border border-[#EBECF0]">
                              <h6 className="text-[10px] font-bold text-[#7A869A] uppercase tracking-wider mb-3">Target Details</h6>
                              <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                                <div className="space-y-4 border-r border-[#EBECF0] pr-8">
                                  <div className="flex items-center justify-between">
                                    <label className="text-xs text-[#42526E]">Duration</label>
                                    <div className="flex items-center gap-2">
                                      <input type="number" min={1} className="w-16 px-2 py-1 border border-[#DFE1E6] rounded text-sm text-center focus:outline-none focus:border-[#4C9AFF] bg-white" value={config.daysToMake || 1} disabled={isReadOnly} onChange={(e) => handleUpdateFormulaConfig(config.recipeId, 'daysToMake', parseInt(e.target.value) || 1)} />
                                      <span className="text-[11px] text-[#7A869A]">days</span>
                                    </div>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <label className="text-xs text-[#42526E]">Daily Meals</label>
                                    <div className="flex items-center gap-2">
                                      <input type="number" min={1} className="w-16 px-2 py-1 border border-[#DFE1E6] rounded text-sm text-center focus:outline-none focus:border-[#4C9AFF] bg-white" value={config.mealsPerDay || 2} disabled={isReadOnly} onChange={(e) => handleUpdateFormulaConfig(config.recipeId, 'mealsPerDay', parseInt(e.target.value) || 1)} />
                                      <span className="text-[11px] text-[#7A869A]">meals</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="space-y-2 flex flex-col justify-center">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[11px] text-[#7A869A]">Energy:</span>
                                    <span className="text-xs font-semibold text-[#172B4D]">{config.metabolizableEnergy} <span className="text-[10px] font-normal text-[#7A869A]">kcal/day</span></span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span className="text-[11px] text-[#7A869A]">Total Food:</span>
                                    <span className="text-xs font-semibold text-[#172B4D]">{config.gramsPerDay} <span className="text-[10px] font-normal text-[#7A869A]">g/day</span></span>
                                  </div>
                                  <div className="flex justify-between items-center font-medium pt-1.5 border-t border-[#EBECF0]">
                                    <span className="text-[11px] text-[#0052CC]">Per Meal:</span>
                                    <span className="text-xs font-bold text-[#0052CC]">{(config.gramsPerDay / Math.max(1, config.mealsPerDay || 1)).toFixed(1)} g</span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="pt-2">
                              <label className="block text-xs font-semibold text-[#172B4D] mb-2">Packaging Type</label>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {[
                                  { value: 'homecooked', label: 'Full Homecooked', priceDay: 150 },
                                  { value: 'premix', label: 'Only Premix', priceDay: 80 },
                                  { value: 'recipe', label: 'Formula Recipe', priceDay: 30 }
                                ].map(type => {
                                  const totalPrice = type.priceDay * (config.daysToMake || 1);
                                  return (
                                    <label key={type.value} className={`flex flex-col p-2.5 border rounded-lg cursor-pointer transition-all ${config.packagingType === type.value ? 'bg-[#EBF3FF] border-[#0052CC]' : 'bg-white border-[#DFE1E6] hover:border-[#B3D4FF]'}`}>
                                      <div className="flex items-center gap-2 mb-1.5">
                                        <input type="radio" name={`packaging-${config.recipeId}`} checked={config.packagingType === type.value} onChange={() => handleUpdateFormulaConfig(config.recipeId, 'packagingType', type.value)} disabled={isReadOnly} className="w-3.5 h-3.5 text-[#0052CC] focus:ring-[#0052CC]" />
                                        <span className="text-xs font-bold text-[#172B4D]">{type.label}</span>
                                      </div>
                                      <div className="flex flex-col pl-5">
                                        <span className="text-[11px] font-bold text-[#0052CC]">฿{type.priceDay}<span className="font-normal text-[#7A869A]"> / day</span></span>
                                        <span className="text-[10px] text-[#7A869A] mt-0.5">Total: <span className="font-semibold text-[#172B4D]">฿{totalPrice.toLocaleString()}</span></span>
                                      </div>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>

                            {config.packagingType === 'homecooked' && (
                              <div className="bg-[#FAFBFC] p-3 rounded border border-[#DFE1E6] space-y-3">
                                <div>
                                  <label className="block text-xs font-semibold text-[#172B4D] mb-2">Add-ons</label>
                                  <div className="flex gap-4">
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                      <input type="checkbox" checked={config.homecookedSticker || false} onChange={(e) => handleUpdateFormulaConfig(config.recipeId, 'homecookedSticker', e.target.checked)} disabled={isReadOnly} className="rounded text-[#0052CC]" />
                                      <span className="text-xs text-[#172B4D]">Sticker</span>
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                      <input type="checkbox" checked={config.homecookedContainer || false} onChange={(e) => handleUpdateFormulaConfig(config.recipeId, 'homecookedContainer', e.target.checked)} disabled={isReadOnly} className="rounded text-[#0052CC]" />
                                      <span className="text-xs text-[#172B4D]">Container</span>
                                    </label>
                                  </div>
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-[#172B4D] mb-2">Mix Type</label>
                                  <div className="flex gap-4">
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                      <input type="radio" name={`mixType-${config.recipeId}`} checked={config.homecookedMixType === 'all_in_one' || !config.homecookedMixType} onChange={() => handleUpdateFormulaConfig(config.recipeId, 'homecookedMixType', 'all_in_one')} disabled={isReadOnly} />
                                      <span className="text-xs text-[#172B4D]">All in one</span>
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                      <input type="radio" name={`mixType-${config.recipeId}`} checked={config.homecookedMixType === 'separated'} onChange={() => handleUpdateFormulaConfig(config.recipeId, 'homecookedMixType', 'separated')} disabled={isReadOnly} />
                                      <span className="text-xs text-[#172B4D]">Separated premix</span>
                                    </label>
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="pt-2 border-t border-[#DFE1E6] space-y-3">
                              <label className="flex items-center gap-2 cursor-pointer bg-[#F4F5F7] p-3 rounded hover:bg-[#EBECF0] transition-colors">
                                <input type="checkbox" checked={config.saveAsNewFormula || false} onChange={(e) => handleUpdateFormulaConfig(config.recipeId, 'saveAsNewFormula', e.target.checked)} disabled={isReadOnly} className="w-4 h-4 rounded text-[#0052CC]" />
                                <div className="flex flex-col">
                                  <span className="text-sm font-bold text-[#172B4D]">Save as new formula for next time</span>
                                  <span className="text-xs text-[#5E6C84] mt-0.5">Saves this customized formula to your active product list.</span>
                                </div>
                              </label>

                              {config.saveAsNewFormula && (
                                <div className="px-3 pb-2 animate-in fade-in slide-in-from-top-1 duration-200">
                                  <label className="block text-xs font-semibold text-[#172B4D] mb-1.5">Recipe Name</label>
                                  <input type="text" value={config.customRecipeName || ""} onChange={(e) => handleUpdateFormulaConfig(config.recipeId, 'customRecipeName', e.target.value)} placeholder="e.g. My Custom Chicken Recipe" className="w-full px-3 py-2 border border-[#DFE1E6] rounded text-sm focus:outline-none focus:border-[#0052CC]" />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {data.foodType === "commercial" && (
        <div className="bg-[#FAFBFC] border border-[#DFE1E6] rounded-md p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#EBF3FF] rounded-full flex items-center justify-center">
                <CloudCog className="w-5 h-5 text-[#0052CC]" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#172B4D]">Commercial Feed Selection</h4>
                <p className="text-[11px] text-[#5E6C84]">Select a brand to view recommended intake</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded border border-[#DFE1E6]">
              <label className="text-[11px] font-bold text-[#7A869A] uppercase">Meals/Day</label>
              <input
                type="number"
                min="1"
                className="w-12 px-1 text-center text-sm font-bold text-[#0052CC] focus:outline-none"
                value={data.commercialMealsPerDay || 2}
                onChange={(e) => onUpdate("commercialMealsPerDay", parseInt(e.target.value) || 1)}
              />
            </div>
          </div>

          <div className="grid gap-3 max-h-[300px] overflow-y-auto pr-1">
            {[
              { id: 'brand1', name: 'Royal Canin Hepatic', density: 3.9, match: 98, price: 450 },
              { id: 'brand2', name: 'Hill\'s Prescription Diet l/d', density: 4.1, match: 95, price: 480 },
              { id: 'brand3', name: 'Purina Pro Plan Veterinary Diets HP', density: 3.7, match: 88, price: 420 },
              { id: 'brand4', name: 'Generic Adult Maintenance', density: 3.5, match: 72, price: 250 },
            ].sort((a, b) => b.match - a.match).map(brand => {
              const isSelected = data.selectedCommercialBrand === brand.id;
              const totalGrams = (data.der || 0) / (brand.density / 1000); // generic density is per kg, we want g
              // simplified: density is kcal/g for this calc
              const intakeGrams = (data.der || 0) / brand.density;

              return (
                <div key={brand.id} className={`p-4 border rounded-lg transition-all ${isSelected ? 'border-[#0052CC] bg-[#EBF3FF]' : 'border-[#DFE1E6] bg-white hover:border-[#B3D4FF]'}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        checked={isSelected}
                        onChange={() => onUpdate("selectedCommercialBrand", brand.id)}
                        className="w-4 h-4 text-[#0052CC]"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#172B4D]">{brand.name}</p>
                        <p className="text-[10px] text-[#5E6C84]">{brand.density.toLocaleString()} kcal/kg density</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${brand.match >= 90 ? 'bg-[#E3FCEF] text-[#006644]' : 'bg-[#FFF0B3] text-[#172B4D]'}`}>
                        {brand.match}% MATCH
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="grid grid-cols-2 gap-4 mt-2 pt-3 border-t border-[#B3D4FF] animate-in fade-in duration-200">
                      <div>
                        <p className="text-[10px] font-bold text-[#4C9AFF] uppercase mb-1">Daily Target</p>
                        <p className="text-lg font-bold text-[#172B4D]">{(intakeGrams).toFixed(1)} <span className="text-xs font-normal text-[#7A869A]">g/day</span></p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-[#4C9AFF] uppercase mb-1">Per Meal ({data.commercialMealsPerDay || 2})</p>
                        <p className="text-lg font-bold text-[#0052CC]">{(intakeGrams / (data.commercialMealsPerDay || 2)).toFixed(1)} <span className="text-xs font-normal text-[#7A869A]">g/meal</span></p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {data.foodType === "mixed" && (
        <div className="bg-[#FAFBFC] border border-[#DFE1E6] rounded-md p-4 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="text-sm font-semibold text-[#172B4D]">Mixed Feeding Plan</h4>
              <p className="text-[11px] text-[#5E6C84]">Split nutrition between selected Commercial and Homecooked</p>
            </div>
            <div className="text-right">
              <span className="block text-[10px] font-bold text-[#7A869A] uppercase">Total Energy</span>
              <span className="text-sm font-bold text-[#00875A]">{data.der || 0} kcal</span>
            </div>
          </div>

          <div className="bg-white border border-[#DFE1E6] rounded-lg p-5 space-y-6">
            <div className="space-y-4">
              <label className="block text-xs font-bold text-[#172B4D]">Adjust Split Percentage (%)</label>
              <div className="flex items-center gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[#0052CC] font-bold">Commercial: {data.mixedCommercialPercent || 50}%</span>
                    <span className="text-[#DE350B] font-bold">Homecooked: {100 - (data.mixedCommercialPercent || 50)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    className="w-full h-1.5 bg-[#DFE1E6] rounded-lg appearance-none cursor-pointer accent-[#0052CC]"
                    value={data.mixedCommercialPercent || 50}
                    onChange={(e) => onUpdate("mixedCommercialPercent", parseInt(e.target.value))}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-[#F0F5FF] rounded-lg border border-[#B3D4FF] flex flex-col">
                <div className="flex justify-between items-center mb-3">
                  <h5 className="text-[11px] font-bold text-[#0052CC] uppercase">Commercial Portion</h5>
                  <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded border border-[#B3D4FF]">
                    <span className="text-[9px] font-bold text-[#7A869A] uppercase">Meals</span>
                    <input
                      type="number"
                      min="1"
                      className="w-8 text-center text-[11px] font-bold text-[#0052CC] focus:outline-none"
                      value={data.mixedCommercialMealsPerDay || 2}
                      onChange={(e) => onUpdate("mixedCommercialMealsPerDay", parseInt(e.target.value) || 1)}
                    />
                  </div>
                </div>
                <div className="flex-1 space-y-2 overflow-y-auto max-h-[200px] pr-1">
                  {[
                    { id: 'brand1', name: 'Royal Canin Hepatic', density: 3.9, match: 98 },
                    { id: 'brand2', name: 'Hill\'s Prescription Diet l/d', density: 4.1, match: 95 },
                  ].map(brand => {
                    const isSelected = data.mixedSelectedCommercialBrand === brand.id;
                    const energy = Math.round((data.der || 0) * (data.mixedCommercialPercent || 50) / 100);
                    const amount = (energy / brand.density).toFixed(1);
                    return (
                      <div
                        key={brand.id}
                        onClick={() => onUpdate("mixedSelectedCommercialBrand", brand.id)}
                        className={`p-2 border rounded cursor-pointer transition-all ${isSelected ? 'border-[#0052CC] bg-white shadow-sm' : 'border-transparent hover:bg-[#EBF3FF]'}`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[11px] font-bold text-[#172B4D]">{brand.name}</span>
                          <span className="text-[9px] font-bold text-[#00875A]">{brand.match}%</span>
                        </div>
                        {isSelected && (
                          <div className="mt-1 pt-1 border-t border-[#DFE1E6] flex justify-between text-[10px]">
                            <span className="text-[#5E6C84]">{energy} kcal</span>
                            <span className="font-bold text-[#0052CC]">{amount} g</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 bg-[#FFF0F0] rounded-lg border border-[#FFBDAD] space-y-3">
                <h5 className="text-[11px] font-bold text-[#DE350B] uppercase">Homecooked Portion</h5>
                <div className="bg-white/50 p-2 rounded border border-[#FFBDAD] border-dashed">
                  <p className="text-[10px] text-[#5E6C84] mb-1">Target Energy:</p>
                  <p className="text-sm font-bold text-[#172B4D]">{Math.round((data.der || 0) * (100 - (data.mixedCommercialPercent || 50)) / 100)} kcal</p>
                </div>
                <p className="text-[10px] text-[#DE350B] font-bold italic animate-pulse">Select recipe formula below ↓</p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#DFE1E6]">
            <h4 className="text-xs font-bold text-[#172B4D] mb-3 uppercase tracking-wider">Select Formula for Homecooked portion</h4>
          </div>
        </div>
      )}

      {(data.foodType === 'homecooked' || data.foodType === 'mixed') && selectedFormulas.length > 0 && (
        <div className="mt-8 pt-6 border-t border-[#DFE1E6] space-y-8">

          {/* Delivery Options (Moved Up) */}
          <div>
            <h3 className="text-base font-bold text-[#172B4D] mb-4 flex items-center gap-2">
              Delivery Options
            </h3>
            <div className="grid gap-3">
              {[
                { value: 'pickup', label: 'Pickup at Hospital', subLabel: 'Available at Branch 1 & Branch 2', price: 0, priceLabel: 'Free' },
                { value: 'delivery', label: 'Deliver to Ordering Hospital', subLabel: 'Standard delivery via carrier', price: 50, priceLabel: '+฿50.00' },
                { value: 'other', label: 'Other', subLabel: 'Please contact admin to discuss costs and arrangements', price: 0, priceLabel: 'Contact Us' }
              ].map(option => (
                <label key={option.value} className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${data.deliveryOption === option.value ? 'border-[#0052CC] bg-[#EBF3FF]' : 'border-[#DFE1E6] bg-white hover:border-[#B3D4FF]'}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="deliveryOption"
                      value={option.value}
                      checked={data.deliveryOption === option.value}
                      onChange={(e) => onUpdate('deliveryOption', e.target.value)}
                      disabled={isReadOnly}
                      className="w-4 h-4 text-[#0052CC] focus:ring-[#0052CC]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#172B4D]">{option.label}</p>
                      <p className="text-xs text-[#5E6C84] mt-0.5">{option.subLabel}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-bold ${data.deliveryOption === option.value ? 'text-[#0052CC]' : 'text-[#5E6C84]'}`}>
                    {option.priceLabel}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <h3 className="text-base font-bold text-[#172B4D] mb-4 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-[#5E6C84]" /> Final Order Summary
            </h3>
            <div className="bg-[#FAFBFC] border border-[#DFE1E6] rounded-lg overflow-hidden shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F4F5F7] border-b border-[#DFE1E6] text-xs text-[#5E6C84]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Description</th>
                    <th className="px-4 py-3 font-semibold">Quantity / Details</th>
                    <th className="px-4 py-3 font-semibold text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F5F7] bg-white">
                  {selectedFormulas.map(config => {
                    const formula = homecookedRecipes.find(f => f.recipeId === config.recipeId);
                    const prices: Record<string, number> = { 'homecooked': 150, 'premix': 80, 'recipe': 30 };
                    const basePricePerDay = prices[config.packagingType] || 0;
                    const addOnPrice = config.packagingType === 'homecooked' ? ((config.homecookedSticker ? 10 : 0) + (config.homecookedContainer ? 20 : 0)) : 0;
                    const calculatedPrice = (basePricePerDay + addOnPrice) * (config.daysToMake || 1);
                    return (
                      <tr key={config.recipeId}>
                        <td className="px-4 py-3 font-medium text-[#172B4D]">
                          <div className="flex flex-col">
                            <span>{formula?.recipeName || 'Product'}</span>
                            {config.customRecipeName && <span className="text-[10px] text-[#0052CC] font-bold">Save as: {config.customRecipeName}</span>}
                            {data.foodType === 'mixed' && <span className="text-[10px] text-[#DE350B] font-bold uppercase">(Mixed Part: Homecooked)</span>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[#5E6C84]">
                          {config.daysToMake || 1} Days • <span className="capitalize">{config.packagingType}</span>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-[#172B4D]">
                          ฿{calculatedPrice.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}

                  {/* Mixed Mode: Show Commercial part in summary */}
                  {data.foodType === 'mixed' && data.mixedSelectedCommercialBrand && (
                    <tr className="bg-[#F0F5FF]">
                      <td className="px-4 py-3 font-medium text-[#172B4D]">
                        <div className="flex flex-col">
                          <span>{data.mixedSelectedCommercialBrand === 'brand1' ? 'Royal Canin Hepatic' : "Hill's l/d"}</span>
                          <span className="text-[10px] text-[#0052CC] font-bold uppercase">(Mixed Part: Commercial)</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#5E6C84]">
                        Kibble Selection
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#172B4D]">
                        Market Price
                      </td>
                    </tr>
                  )}
                  {/* Delivery row */}
                  {data.deliveryOption && (
                    <tr className="bg-[#F9FAFB]">
                      <td className="px-4 py-3 text-[#5E6C84]">Delivery Fee</td>
                      <td className="px-4 py-3 text-[#5E6C84] capitalize">{data.deliveryOption}</td>
                      <td className="px-4 py-3 text-right font-semibold text-[#172B4D]">
                        ฿{data.deliveryOption === 'delivery' ? '50' : '0'}
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot className="bg-[#F4F5F7] border-t border-[#DFE1E6]">
                  <tr>
                    <td colSpan={2} className="px-4 py-3 font-bold text-right text-[#172B4D]">Total Order Estimation</td>
                    <td className="px-4 py-3 font-bold text-right text-[#0052CC] text-lg">
                      ฿{(
                        selectedFormulas.reduce((total, config) => {
                          const prices: Record<string, number> = { 'homecooked': 150, 'premix': 80, 'recipe': 30 };
                          const basePricePerDay = prices[config.packagingType] || 0;
                          const addOnPrice = config.packagingType === 'homecooked' ? ((config.homecookedSticker ? 10 : 0) + (config.homecookedContainer ? 20 : 0)) : 0;
                          return total + ((basePricePerDay + addOnPrice) * (config.daysToMake || 1));
                        }, 0) + (data.deliveryOption === 'delivery' ? 50 : 0)
                      ).toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Step 5: Order Summary (Booking-style Redesign)
function Step5OrderSummary({
  data,
  onUpdate,
  patient,
  onConfirm,
  isReadOnly = false,
}: {
  data: TreatmentData;
  onUpdate: (field: keyof TreatmentData, value: any) => void;
  patient: Patient;
  onConfirm: () => void;
  isReadOnly?: boolean;
}) {
  const selectedFormulas = (data.selectedFormulas || []) as SelectedFormulaConfig[];
  const isMixed = data.foodType === 'mixed';

  // Calculate total
  const totalAmount = selectedFormulas.reduce((total, config) => {
    const prices: Record<string, number> = { 'homecooked': 150, 'premix': 80, 'recipe': 30 };
    const basePricePerDay = prices[config.packagingType] || 0;
    const addOnPrice = config.packagingType === 'homecooked' ? ((config.homecookedSticker ? 10 : 0) + (config.homecookedContainer ? 20 : 0)) : 0;
    return total + ((basePricePerDay + addOnPrice) * (config.daysToMake || 1));
  }, 0) + (data.deliveryOption === 'delivery' ? 50 : 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#DFE1E6] pb-4">
        <div>
          <h2 className="text-xl font-bold text-[#172B4D]">Order Summary</h2>
          <p className="text-[#5E6C84] text-xs mt-1">Please review all details before confirming the order.</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-[#5E6C84] uppercase font-bold tracking-wider">Status</p>
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-[#FFF0B3] text-[#172B4D]">Pending Confirmation</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Summary Info (Booking-style) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-[#FAFBFC] border border-[#DFE1E6] rounded-lg p-4 space-y-4">
            {/* Patient & Clinical */}
            <div>
              <h4 className="text-[10px] font-bold text-[#7A869A] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Dog className="w-3 h-3" /> Basic Information
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-[10px] text-[#5E6C84]">Patient</p>
                  <p className="text-xs font-bold text-[#172B4D]">{patient.name}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#5E6C84]">Weight</p>
                  <p className="text-xs font-bold text-[#172B4D]">{patient.weight} kg</p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DFE1E6]">
              <h4 className="text-[10px] font-bold text-[#7A869A] uppercase tracking-wider mb-2">Clinical Context</h4>
              <div className="space-y-1.5">
                <div>
                  <p className="text-[10px] text-[#5E6C84]">Diagnosis</p>
                  <div className="flex flex-wrap gap-1 mt-0.5">
                    {data.diagnosisStatus === 'healthy' ? (
                      <span className="text-[11px] font-medium text-[#00875A]">Healthy</span>
                    ) : (
                      (data.diagnosisList || []).map((d: string) => (
                        <span key={d} className="bg-white border border-[#DFE1E6] px-1.5 py-0.5 rounded text-[10px] text-[#172B4D]">{d}</span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DFE1E6]">
              <h4 className="text-[10px] font-bold text-[#7A869A] uppercase tracking-wider mb-2">Nutrition Plan</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center bg-white p-2 rounded border border-[#EBECF0]">
                  <span className="text-[10px] text-[#5E6C84]">Target DER</span>
                  <span className="text-xs font-bold text-[#0052CC]">{data.der || 0} kcal</span>
                </div>
                <div className="flex justify-between items-center bg-white p-2 rounded border border-[#EBECF0]">
                  <span className="text-[10px] text-[#5E6C84]">Ideal Weight</span>
                  <span className="text-xs font-bold text-[#172B4D]">{data.idealWeight || patient.weight} kg</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DFE1E6]">
              <h4 className="text-[10px] font-bold text-[#7A869A] uppercase tracking-wider mb-2">Logistics</h4>
              <div className="bg-white p-2 rounded border border-[#EBECF0]">
                <p className="text-[10px] text-[#5E6C84]">Delivery via</p>
                <p className="text-xs font-bold text-[#172B4D] capitalize mt-0.5">{data.deliveryOption || 'Pickup'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Items & Payment */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-[#DFE1E6] rounded-lg overflow-hidden flex flex-col h-full">
            <div className="px-4 py-3 bg-[#FAFBFC] border-b border-[#DFE1E6]">
              <h4 className="text-sm font-bold text-[#172B4D]">Order Items</h4>
            </div>

            <div className="flex-1 divide-y divide-[#F4F5F7]">
              {selectedFormulas.map(config => {
                const prices: Record<string, number> = { 'homecooked': 150, 'premix': 80, 'recipe': 30 };
                const addOnPrice = config.packagingType === 'homecooked' ? ((config.homecookedSticker ? 10 : 0) + (config.homecookedContainer ? 20 : 0)) : 0;
                const unitPrice = prices[config.packagingType] + addOnPrice;

                return (
                  <div key={config.recipeId} className="p-4 flex justify-between items-start">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[#172B4D]">
                        {config.customRecipeName || "Personalized Formula"}
                        {isMixed && <span className="ml-2 text-[10px] text-[#DE350B] uppercase font-bold tracking-tighter">(Mixed: Homecooked)</span>}
                      </p>
                      <div className="flex gap-3 text-[11px] text-[#5E6C84]">
                        <span>{config.daysToMake} Days</span>
                        <span>•</span>
                        <span className="capitalize">{config.packagingType}</span>
                        <span>•</span>
                        <span>{config.gramsPerDay} g/day</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-[#172B4D]">฿{(unitPrice * config.daysToMake).toLocaleString()}</p>
                      <p className="text-[10px] text-[#5E6C84]">฿{unitPrice}/day</p>
                    </div>
                  </div>
                );
              })}

              {isMixed && data.mixedSelectedCommercialBrand && (
                <div className="p-4 flex justify-between items-start bg-[#F0F5FF]">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#172B4D]">
                      {data.mixedSelectedCommercialBrand === 'brand1' ? 'Royal Canin Hepatic' : "Hill's l/d"}
                      <span className="ml-2 text-[10px] text-[#0052CC] uppercase font-bold tracking-tighter">(Mixed: Commercial)</span>
                    </p>
                    <p className="text-[11px] text-[#5E6C84]">Kibble Selection</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#172B4D]">Market Price</p>
                    <p className="text-[10px] text-[#5E6C84]">Paid at pharmacy</p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-[#FAFBFC] border-t border-[#DFE1E6] space-y-3">
              <div className="flex justify-between items-center text-xs text-[#5E6C84]">
                <span>Logistics Fee</span>
                <span className="font-bold text-[#172B4D]">฿{data.deliveryOption === 'delivery' ? '50.00' : '0.00'}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-[#DFE1E6]">
                <div>
                  <p className="text-[10px] font-bold text-[#7A869A] uppercase">Grand Total</p>
                  <p className="text-2xl font-black text-[#0052CC]">฿{totalAmount.toLocaleString()}</p>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Post-Order Confirmation & Printing Modal
function OrderConfirmModal({
  isOpen,
  onClose,
  onFinalize,
  data
}: {
  isOpen: boolean;
  onClose: () => void;
  onFinalize: () => void;
  data: TreatmentData;
}) {
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md relative animate-in zoom-in-95 duration-200 overflow-hidden">
        {!success ? (
          <div className="p-6 space-y-4">
            <div className="w-16 h-16 bg-[#E3FCEF] rounded-full flex items-center justify-center mx-auto">
              <ShoppingCart className="w-8 h-8 text-[#00875A]" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-[#172B4D]">Confirm Order?</h3>
              <p className="text-sm text-[#5E6C84]">This will send the order details to the Billing department and finalize the treatment record.</p>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => setSuccess(true)}
                className="w-full bg-[#0052CC] text-white py-3 rounded-lg font-bold hover:bg-[#0747A6] shadow-sm"
              >
                Send to Billing
              </button>
              <button
                onClick={onClose}
                className="w-full bg-white border border-[#DFE1E6] text-[#42526E] py-2.5 rounded-lg font-bold hover:bg-[#F4F5F7]"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            <div className="w-16 h-16 bg-[#E3FCEF] rounded-full flex items-center justify-center mx-auto text-[#00875A] animate-bounce">
              <Check className="w-8 h-8" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-[#172B4D]">Order Sent!</h3>
              <p className="text-sm text-[#5E6C84]">The order has been successfully queued for billing.</p>
            </div>

            <div className="space-y-3 bg-[#FAFBFC] p-4 rounded-lg border border-[#DFE1E6]">
              <p className="text-[10px] font-bold text-[#7A869A] uppercase text-center mb-1">Print Documents</p>
              <button
                onClick={() => window.print()}
                className="w-full flex items-center justify-between p-3 bg-white border border-[#DFE1E6] rounded-md hover:border-[#0052CC] hover:text-[#0052CC] transition-all group"
              >
                <div className="flex flex-col items-start">
                  <span className="text-xs font-bold">Treatment Summary PDF</span>
                  <span className="text-[9px] text-[#5E6C84]">Patient, Chemical, & Formula</span>
                </div>
                <Sparkles className="w-4 h-4 text-[#0052CC] opacity-30 group-hover:opacity-100" />
              </button>
            </div>

            <button
              onClick={onFinalize}
              className="w-full bg-[#00875A] text-white py-3 rounded-lg font-bold hover:bg-[#006644] shadow-sm flex items-center justify-center gap-2"
            >
              Finish Workflow
              <ArrowLeft className="w-4 h-4 rotate-180" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Print Styles & PDF Component ---

const printStyles = `
  @media print {
    /* Hide everything by default */
    body * {
      visibility: hidden;
    }
    /* Only show the print container and its children */
    #print-summary, #print-summary * {
      visibility: visible;
    }
    #print-summary {
      position: absolute !important;
      left: 0 !important;
      top: 0 !important;
      width: 100% !important;
      height: auto !important;
      background: white !important;
      padding: 0 !important;
      margin: 0 !important;
      display: block !important;
    }
    /* Simple reset for tables and layout in print */
    table { page-break-inside: auto; }
    tr { page-break-inside: avoid; page-break-after: auto; }
    @page {
      size: A4;
      margin: 15mm;
    }
  }
`;

function TreatmentSummaryPDF({
  data,
  patient
}: {
  data: TreatmentData,
  patient: any
}) {
  const selectedFormulas = (data.selectedFormulas || []) as SelectedFormulaConfig[];
  const formula = selectedFormulas[0];

  if (!formula) return null;

  return (
    <div id="print-summary" className="hidden print:block font-sans text-[#172B4D] bg-white">
      <style dangerouslySetInnerHTML={{ __html: printStyles }} />

      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-[#0052CC] pb-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-[#0052CC]">PAW CARE</h1>
          <p className="text-[10px] text-[#5E6C84] uppercase tracking-widest font-bold">Animal Hospital Management System</p>
        </div>
        <div className="text-right">
          <h2 className="text-lg font-bold">Treatment Summary</h2>
          <p className="text-xs text-[#5E6C84]">{new Date().toLocaleDateString('en-GB')}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        {/* Patient Info */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[#0052CC] uppercase border-b border-[#EBECF0] pb-1">Patient Information</h3>
          <div className="grid grid-cols-2 gap-y-2 text-xs">
            <span className="text-[#5E6C84]">Name:</span>
            <span className="font-bold">{patient.name}</span>
            <span className="text-[#5E6C84]">Species / Breed:</span>
            <span>{patient.species} / {patient.breed}</span>
            <span className="text-[#5E6C84]">Weight / Age:</span>
            <span>{patient.weight} kg / {patient.age} yrs</span>
            <span className="text-[#5E6C84]">BS (BCS):</span>
            <span className="font-bold">{data.bodyConditionScore || '-'} / 9</span>
          </div>
        </div>

        {/* Clinical Info */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[#0052CC] uppercase border-b border-[#EBECF0] pb-1">Clinical Context</h3>
          <div className="space-y-2 text-xs">
            <div>
              <p className="text-[#5E6C84] mb-0.5">Primary Diagnosis:</p>
              <p className="font-bold">
                {data.diagnosisStatus === 'healthy' ? 'Healthy' : (data.diagnosisList || []).join(', ') || 'No diagnosis recorded'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Feeding Instructions */}
      <div className="bg-[#F4F5F7] p-4 rounded-lg mb-8 border border-[#DFE1E6]">
        <h3 className="text-xs font-bold text-[#172B4D] uppercase mb-3 flex items-center gap-2">
          Feeding Instructions
        </h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-white p-3 rounded border border-[#DFE1E6]">
            <p className="text-[10px] text-[#5E6C84] uppercase font-bold">Total Grams / Day</p>
            <p className="text-xl font-black text-[#0052CC]">
              {selectedFormulas.reduce((sum, f) => sum + (f.gramsPerDay || 0), 0)}g
            </p>
          </div>
          <div className="bg-white p-3 rounded border border-[#DFE1E6]">
            <p className="text-[10px] text-[#5E6C84] uppercase font-bold">Grams / Meal</p>
            <p className="text-xl font-black text-[#0052CC]">
              {Math.round(selectedFormulas.reduce((sum, f) => sum + (f.gramsPerDay || 0), 0) / (formula.mealsPerDay || 2))}g
            </p>
            <p className="text-[9px] text-[#5E6C84] mt-0.5">Based on {formula.mealsPerDay || 2} meals/day</p>
          </div>
          <div className="bg-white p-3 rounded border border-[#DFE1E6]">
            <p className="text-[10px] text-[#5E6C84] uppercase font-bold">Daily Energy (kcal)</p>
            <p className="text-xl font-black text-[#172B4D]">{data.der || 0}</p>
          </div>
        </div>
      </div>

      {/* Chemical Composition Table */}
      <div className="mb-8">
        <h3 className="text-xs font-bold text-[#0052CC] uppercase border-b border-[#EBECF0] pb-1 mb-3">Nutritional Analysis (Chemical Composition %)</h3>
        <table className="w-full text-[10px]">
          <thead>
            <tr className="bg-[#F4F5F7] text-[#5E6C84]">
              <th className="px-3 py-2 text-left">Nutrient</th>
              <th className="px-3 py-2 text-right">Fresh Matter (%)</th>
              <th className="px-3 py-2 text-right">Dry Matter (%)</th>
              <th className="px-3 py-2 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBECF0]">
            {(formula.recipeNutrients || []).slice(0, 15).map((n: any, i: number) => (
              <tr key={i}>
                <td className="px-3 py-1.5 font-bold">{n.nutrientName}</td>
                <td className="px-3 py-1.5 text-right font-mono">{n.percentFm.toFixed(2)}%</td>
                <td className="px-3 py-1.5 text-right font-mono">{n.percentDm.toFixed(2)}%</td>
                <td className="px-3 py-1.5 text-center">
                  <span className={n.isInRange ? 'text-[#00875A]' : 'text-[#DE350B]'}>
                    {n.isInRange ? 'Within Range' : 'Out of Range'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Formula Detail Table */}
      <div className="page-break-before-auto">
        <h3 className="text-xs font-bold text-[#0052CC] uppercase border-b border-[#EBECF0] pb-1 mb-3">Personalized Formula Breakdown</h3>
        <table className="w-full text-[10px]">
          <thead>
            <tr className="bg-[#F4F5F7] text-[#5E6C84]">
              <th className="px-3 py-2 text-left">Ingredient</th>
              <th className="px-3 py-2 text-right">Percentage (%)</th>
              <th className="px-3 py-2 text-right">Amount (g/day)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBECF0]">
            {(formula.ingredients || []).map((ing: any, i: number) => (
              <tr key={i}>
                <td className="px-3 py-1.5 font-bold">{ing.name}</td>
                <td className="px-3 py-1.5 text-right font-mono">{((ing.amount / (formula.gramsPerDay || 1)) * 100).toFixed(1)}%</td>
                <td className="px-3 py-1.5 text-right font-mono font-bold">{ing.amount.toFixed(1)}g</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-[#FAFBFC] font-black border-t-2 border-[#DFE1E6]">
              <td className="px-3 py-2">Total Food Amount</td>
              <td className="px-3 py-2 text-right">100.0%</td>
              <td className="px-3 py-2 text-right text-[#0052CC]">{formula.gramsPerDay}g</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Footer */}
      <div className="mt-12 pt-4 border-t border-[#DFE1E6] text-center">
        <p className="text-[10px] text-[#5E6C84]">This document generated by PAW CARE Nutrition Engine • {new Date().toLocaleString()}</p>
      </div>
    </div>
  );
}
