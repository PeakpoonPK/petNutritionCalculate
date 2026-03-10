// Nutrient Profiles Data — AAFCO baselines + disease-specific requirements
// Merge logic: min = max(all mins), max = min(all maxes) per nutrient

export interface NutrientEntry {
    nutrientName: string;
    unit: string;
    type: "Energy" | "ProximateAnalysis" | "AminoAcids" | "FattyAcids" | "Minerals" | "Vitamins";
    min: number;
    max: number; // 999999 = no upper limit
}

export interface NutrientProfile {
    id: string;
    name: string;
    label: string; // human-readable display name
    type: "profileRef" | "requirement";
    species: "dog" | "cat" | "both";
    nutrients: NutrientEntry[];
}

export interface MergedNutrient extends NutrientEntry {
    isConflict: boolean; // true when min > max after merge
    isSelected: boolean; // user toggle for food formula
    originalMin: number; // auto-computed value for Reset
    originalMax: number;
}

// ─── NUTRIENT TYPE ORDER ────────────────────────────────────────────────────
export const NUTRIENT_TYPE_ORDER: NutrientEntry["type"][] = [
    "Energy",
    "ProximateAnalysis",
    "AminoAcids",
    "FattyAcids",
    "Minerals",
    "Vitamins",
];

export const NUTRIENT_TYPE_LABELS: Record<NutrientEntry["type"], string> = {
    Energy: "Energy",
    ProximateAnalysis: "Proximate Analysis",
    AminoAcids: "Amino Acids",
    FattyAcids: "Fatty Acids",
    Minerals: "Minerals",
    Vitamins: "Vitamins",
};

// ─── PROFILES ───────────────────────────────────────────────────────────────
export const nutrientProfiles: NutrientProfile[] = [
    // ═══════════════════════════════════════════════════
    //  AAFCO 2025 — Dog Adult Maintenance
    // ═══════════════════════════════════════════════════
    {
        id: "AAFCO2025AdultMaintenance",
        name: "AAFCO2025AdultMaintenance",
        label: "AAFCO 2025 — Dog Adult Maintenance",
        type: "profileRef",
        species: "dog",
        nutrients: [
            { nutrientName: "ME", unit: "kcal", type: "Energy", min: 0, max: 999999 },
            { nutrientName: "Moisture", unit: "g", type: "ProximateAnalysis", min: 0, max: 999999 },
            { nutrientName: "Crude protein", unit: "g", type: "ProximateAnalysis", min: 18, max: 999999 },
            { nutrientName: "Crude fat", unit: "g", type: "ProximateAnalysis", min: 5.5, max: 999999 },
            { nutrientName: "Crude ash", unit: "g", type: "ProximateAnalysis", min: 0, max: 999999 },
            { nutrientName: "Crude fiber", unit: "g", type: "ProximateAnalysis", min: 0, max: 999999 },
            { nutrientName: "Arginine", unit: "g", type: "AminoAcids", min: 0.51, max: 999999 },
            { nutrientName: "Histidine", unit: "g", type: "AminoAcids", min: 0.19, max: 999999 },
            { nutrientName: "Isoleucine", unit: "g", type: "AminoAcids", min: 0.38, max: 999999 },
            { nutrientName: "Leucine", unit: "g", type: "AminoAcids", min: 0.68, max: 999999 },
            { nutrientName: "Lysine", unit: "g", type: "AminoAcids", min: 0.63, max: 999999 },
            { nutrientName: "Methionine+Cystine", unit: "g", type: "AminoAcids", min: 0.65, max: 999999 },
            { nutrientName: "Phenylalanine+Tyrosine", unit: "g", type: "AminoAcids", min: 0.74, max: 999999 },
            { nutrientName: "Threonine", unit: "g", type: "AminoAcids", min: 0.48, max: 999999 },
            { nutrientName: "Tryptophan", unit: "g", type: "AminoAcids", min: 0.16, max: 999999 },
            { nutrientName: "Valine", unit: "g", type: "AminoAcids", min: 0.49, max: 999999 },
            { nutrientName: "Taurine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Glutamine", unit: "mg", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Linoleic acid (Omega-6)", unit: "g", type: "FattyAcids", min: 1.1, max: 999999 },
            { nutrientName: "ALA (Omega-3)", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "EPA (Omega-3)", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "DHA (Omega-3)", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "EPA+DHA", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "Arachidonic acid", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "Omega-3", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "O6/O3 Ratio", unit: "%", type: "FattyAcids", min: 0, max: 30 },
            { nutrientName: "Calcium", unit: "mg", type: "Minerals", min: 0.5, max: 2.5 },
            { nutrientName: "Phosphorus", unit: "mg", type: "Minerals", min: 0.4, max: 1.6 },
            { nutrientName: "Ca/P Ratio", unit: "%", type: "Minerals", min: 1, max: 2 },
            { nutrientName: "Potassium", unit: "mg", type: "Minerals", min: 0.6, max: 999999 },
            { nutrientName: "Sodium", unit: "mg", type: "Minerals", min: 0.08, max: 999999 },
            { nutrientName: "Chloride", unit: "mg", type: "Minerals", min: 0.12, max: 999999 },
            { nutrientName: "Magnesium", unit: "mg", type: "Minerals", min: 0.06, max: 999999 },
            { nutrientName: "Iron", unit: "mg", type: "Minerals", min: 40, max: 999999 },
            { nutrientName: "Copper", unit: "mg", type: "Minerals", min: 7.3, max: 999999 },
            { nutrientName: "Manganese", unit: "mg", type: "Minerals", min: 5, max: 999999 },
            { nutrientName: "Zinc", unit: "mg", type: "Minerals", min: 80, max: 999999 },
            { nutrientName: "Iodine", unit: "mg", type: "Minerals", min: 1, max: 11 },
            { nutrientName: "Selenium", unit: "µg", type: "Minerals", min: 0.35, max: 2 },
            { nutrientName: "Vitamin A", unit: "IU", type: "Vitamins", min: 5000, max: 250000 },
            { nutrientName: "Vitamin C", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Vitamin D", unit: "IU", type: "Vitamins", min: 500, max: 3000 },
            { nutrientName: "Vitamin E", unit: "mg", type: "Vitamins", min: 50, max: 999999 },
            { nutrientName: "Vitamin K", unit: "µg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Thiamine (B1)", unit: "mg", type: "Vitamins", min: 2.25, max: 999999 },
            { nutrientName: "Riboflavin (B2)", unit: "mg", type: "Vitamins", min: 5.2, max: 999999 },
            { nutrientName: "Niacin (B3)", unit: "mg", type: "Vitamins", min: 13.6, max: 999999 },
            { nutrientName: "Pantothenic acid (B5)", unit: "mg", type: "Vitamins", min: 12, max: 999999 },
            { nutrientName: "Pyridoxine (B6)", unit: "mg", type: "Vitamins", min: 1.5, max: 999999 },
            { nutrientName: "Folic acid (B9)", unit: "µg", type: "Vitamins", min: 0.216, max: 999999 },
            { nutrientName: "Cobalamin (B12)", unit: "µg", type: "Vitamins", min: 0.028, max: 999999 },
            { nutrientName: "Choline", unit: "mg", type: "Vitamins", min: 1360, max: 999999 },
            { nutrientName: "Biotin (B7,H)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
        ],
    },

    // ═══════════════════════════════════════════════════
    //  Hand 2010 — Reproducing/Mating (Dog)
    // ═══════════════════════════════════════════════════
    {
        id: "Hand2010ReproducingMating",
        name: "Hand2010ReproducingMating",
        label: "Hand 2010 — Reproducing / Mating",
        type: "requirement",
        species: "dog",
        nutrients: [
            { nutrientName: "ME", unit: "kcal", type: "Energy", min: 3500, max: 4500 },
            { nutrientName: "Moisture", unit: "g", type: "ProximateAnalysis", min: 0, max: 999999 },
            { nutrientName: "Crude protein", unit: "g", type: "ProximateAnalysis", min: 15, max: 30 },
            { nutrientName: "Crude fat", unit: "g", type: "ProximateAnalysis", min: 10, max: 20 },
            { nutrientName: "Crude ash", unit: "g", type: "ProximateAnalysis", min: 0, max: 999999 },
            { nutrientName: "Crude fiber", unit: "g", type: "ProximateAnalysis", min: 0, max: 999999 },
            { nutrientName: "Arginine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Histidine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Isoleucine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Leucine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Lysine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Methionine+Cystine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Phenylalanine+Tyrosine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Threonine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Tryptophan", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Valine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Taurine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Glutamine", unit: "mg", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Linoleic acid (Omega-6)", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "ALA (Omega-3)", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "EPA (Omega-3)", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "DHA (Omega-3)", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "EPA+DHA", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "Arachidonic acid", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "Omega-3", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "O6/O3 Ratio", unit: "%", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "Calcium", unit: "mg", type: "Minerals", min: 0.5, max: 1 },
            { nutrientName: "Phosphorus", unit: "mg", type: "Minerals", min: 0.4, max: 0.7 },
            { nutrientName: "Ca/P Ratio", unit: "%", type: "Minerals", min: 1, max: 5 },
            { nutrientName: "Potassium", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Sodium", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Chloride", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Magnesium", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Iron", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Copper", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Manganese", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Zinc", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Iodine", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Selenium", unit: "µg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Vitamin A", unit: "IU", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Vitamin C", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Vitamin D", unit: "IU", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Vitamin E", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Vitamin K", unit: "µg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Thiamine (B1)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Riboflavin (B2)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Niacin (B3)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Pantothenic acid (B5)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Pyridoxine (B6)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Folic acid (B9)", unit: "µg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Cobalamin (B12)", unit: "µg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Choline", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Biotin (B7,H)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
        ],
    },

    // ═══════════════════════════════════════════════════
    //  Chronic Kidney Disease — Normal Potassium (Dog)
    // ═══════════════════════════════════════════════════
    {
        id: "ChronicKidneyDisease(NormalK)",
        name: "ChronicKidneyDisease(NormalK)",
        label: "Chronic Kidney Disease (Normal K)",
        type: "requirement",
        species: "dog",
        nutrients: [
            { nutrientName: "ME", unit: "kcal", type: "Energy", min: 0, max: 999999 },
            { nutrientName: "Moisture", unit: "g", type: "ProximateAnalysis", min: 0, max: 999999 },
            { nutrientName: "Crude protein", unit: "g", type: "ProximateAnalysis", min: 14, max: 20 },
            { nutrientName: "Crude fat", unit: "g", type: "ProximateAnalysis", min: 0, max: 999999 },
            { nutrientName: "Crude ash", unit: "g", type: "ProximateAnalysis", min: 0, max: 999999 },
            { nutrientName: "Crude fiber", unit: "g", type: "ProximateAnalysis", min: 0, max: 999999 },
            { nutrientName: "Arginine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Histidine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Isoleucine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Leucine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Lysine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Methionine+Cystine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Phenylalanine+Tyrosine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Threonine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Tryptophan", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Valine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Taurine", unit: "g", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Glutamine", unit: "mg", type: "AminoAcids", min: 0, max: 999999 },
            { nutrientName: "Linoleic acid (Omega-6)", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "ALA (Omega-3)", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "EPA (Omega-3)", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "DHA (Omega-3)", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "EPA+DHA", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "Arachidonic acid", unit: "g", type: "FattyAcids", min: 0, max: 999999 },
            { nutrientName: "Omega-3", unit: "g", type: "FattyAcids", min: 0.4, max: 2.5 },
            { nutrientName: "O6/O3 Ratio", unit: "%", type: "FattyAcids", min: 1, max: 7 },
            { nutrientName: "Calcium", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Phosphorus", unit: "mg", type: "Minerals", min: 0.2, max: 0.5 },
            { nutrientName: "Ca/P Ratio", unit: "%", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Potassium", unit: "mg", type: "Minerals", min: 0.4, max: 0.8 },
            { nutrientName: "Sodium", unit: "mg", type: "Minerals", min: 0, max: 0.3 },
            { nutrientName: "Chloride", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Magnesium", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Iron", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Copper", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Manganese", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Zinc", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Iodine", unit: "mg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Selenium", unit: "µg", type: "Minerals", min: 0, max: 999999 },
            { nutrientName: "Vitamin A", unit: "IU", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Vitamin C", unit: "mg", type: "Vitamins", min: 100, max: 999999 },
            { nutrientName: "Vitamin D", unit: "IU", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Vitamin E", unit: "mg", type: "Vitamins", min: 400, max: 999999 },
            { nutrientName: "Vitamin K", unit: "µg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Thiamine (B1)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Riboflavin (B2)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Niacin (B3)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Pantothenic acid (B5)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Pyridoxine (B6)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Folic acid (B9)", unit: "µg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Cobalamin (B12)", unit: "µg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Choline", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
            { nutrientName: "Biotin (B7,H)", unit: "mg", type: "Vitamins", min: 0, max: 999999 },
        ],
    },
];

// ─── MERGE FUNCTION ──────────────────────────────────────────────────────────
/**
 * Merges multiple NutrientProfile objects into a single list of MergedNutrient.
 * For each nutrient name:
 *   - min = max of all participating mins  (most conservative lower bound)
 *   - max = min of all participating maxes (most conservative upper bound)
 * If resulting min > max → isConflict = true
 */
export function mergeProfiles(profiles: NutrientProfile[]): MergedNutrient[] {
    const byName = new Map<string, { mins: number[]; maxes: number[]; unit: string; type: NutrientEntry["type"] }>();

    for (const profile of profiles) {
        for (const n of profile.nutrients) {
            if (!byName.has(n.nutrientName)) {
                byName.set(n.nutrientName, { mins: [], maxes: [], unit: n.unit, type: n.type });
            }
            const entry = byName.get(n.nutrientName)!;
            entry.mins.push(n.min);
            entry.maxes.push(n.max);
        }
    }

    const result: MergedNutrient[] = [];
    byName.forEach((v, name) => {
        const mergedMin = Math.max(...v.mins);
        const mergedMax = Math.min(...v.maxes);
        result.push({
            nutrientName: name,
            unit: v.unit,
            type: v.type,
            min: mergedMin,
            max: mergedMax,
            isConflict: mergedMin > mergedMax,
            isSelected: true,
            originalMin: mergedMin,
            originalMax: mergedMax,
        });
    });

    // Sort by type order, then by name
    result.sort((a, b) => {
        const ai = NUTRIENT_TYPE_ORDER.indexOf(a.type);
        const bi = NUTRIENT_TYPE_ORDER.indexOf(b.type);
        if (ai !== bi) return ai - bi;
        return a.nutrientName.localeCompare(b.nutrientName);
    });

    return result;
}

/** Get all AAFCO profiles for a given species */
export function getAafcoProfiles(species: string): NutrientProfile[] {
    return nutrientProfiles.filter(
        (p) => p.type === "profileRef" && (p.species === species.toLowerCase() || p.species === "both")
    );
}

/** Get all disease/additional requirement profiles for a given species */
export function getRequirementProfiles(species: string): NutrientProfile[] {
    return nutrientProfiles.filter(
        (p) => p.type === "requirement" && (p.species === species.toLowerCase() || p.species === "both")
    );
}

/** Find a profile by its name or id */
export function findProfile(nameOrId: string): NutrientProfile | undefined {
    return nutrientProfiles.find((p) => p.id === nameOrId || p.name === nameOrId);
}
