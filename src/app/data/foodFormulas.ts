export interface RawMaterial {
    id: string;
    name: string;
}

export interface FormulaIngredient {
    rawmatId: string;
    percentAmount: number;
}

export interface FoodFormula {
    id: string;
    name: string;
    compositions: string[];
    ingredients: FormulaIngredient[];
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
}

// Map rawmatIds to names and dummy nutrient profiles (per 100g / %) for context purposes.
export const rawMaterials: Record<string, { name: string; nutrients: Record<string, number> }> = {
    "019bbb28-00d2-755b-8336-3503d9e5dc3c": { name: "Jasmine Rice", nutrients: { Moisture: 12, "Crude protein": 7, "Crude fat": 1, ME: 130 } },
    "019bbb28-00d4-755b-8336-70ddc9d6843e": { name: "Chicken Breast", nutrients: { Moisture: 74, "Crude protein": 23, "Crude fat": 1.2, ME: 110 } },
    "019bbb28-00d5-755b-8336-a4f558b5be26": { name: "Duck Breast", nutrients: { Moisture: 73, "Crude protein": 20, "Crude fat": 5, ME: 135 } },
    "019bbb28-00d5-755b-8336-c4ca15db122f": { name: "Beef Lean", nutrients: { Moisture: 71, "Crude protein": 22, "Crude fat": 4, ME: 140 } },
    "019bbb28-00d6-755b-8336-f4a374eb27c9": { name: "Pork Loin", nutrients: { Moisture: 70, "Crude protein": 21, "Crude fat": 6, ME: 155 } },
    "019bbb28-00db-755b-8337-a78f1f772d1c": { name: "Olive Oil", nutrients: { Moisture: 0, "Crude protein": 0, "Crude fat": 100, ME: 884 } },
    "019bbb28-00db-755b-8337-b37295de7c6d": { name: "Egg", nutrients: { Moisture: 75, "Crude protein": 12, "Crude fat": 10, ME: 143 } },
    "019bbb28-00e2-755b-8338-a31d5c9961fa": { name: "Calcium supplement", nutrients: { Moisture: 0, "Crude protein": 0, "Crude fat": 0, ME: 0, Calcium: 40 } },
    "019bbb28-00e4-755b-8338-c1677dec5973": { name: "Vitamins mix", nutrients: { Moisture: 5, "Crude protein": 0, "Crude fat": 0, ME: 0 } },
    "019bbb28-00e4-755b-8338-d284499f173e": { name: "Trace Minerals", nutrients: { Moisture: 2, "Crude protein": 0, "Crude fat": 0, ME: 0 } },
    "019bbb28-00e4-755b-8338-e0bc966c8177": { name: "Carrot", nutrients: { Moisture: 88, "Crude protein": 0.9, "Crude fat": 0.2, ME: 41 } },
    "019bbb28-00e5-755b-8338-f1b19aa683f9": { name: "Pumpkin", nutrients: { Moisture: 90, "Crude protein": 1, "Crude fat": 0.1, ME: 26 } },
    "019bbb28-00e5-755b-8339-05408c7a9734": { name: "Apple", nutrients: { Moisture: 85, "Crude protein": 0.3, "Crude fat": 0.2, ME: 52 } },
    "019bbb28-00e5-755b-8339-17af9d4e4735": { name: "Taurine", nutrients: { Moisture: 0, "Crude protein": 0, "Crude fat": 0, ME: 0 } },
    "019bbb28-00e6-755b-8339-505c735b9d99": { name: "Fish Oil", nutrients: { Moisture: 0, "Crude protein": 0, "Crude fat": 100, ME: 900 } },
    "019bbb28-00e8-755b-8339-873ec0f04b93": { name: "Salt", nutrients: { Moisture: 0, "Crude protein": 0, "Crude fat": 0, ME: 0 } },
    "019bbb28-00e9-755b-8339-a708bbb369d6": { name: "Potassium", nutrients: { Moisture: 0, "Crude protein": 0, "Crude fat": 0, ME: 0 } },
    "019bbb28-00ed-755b-833a-41020218a732": { name: "Kelp", nutrients: { Moisture: 10, "Crude protein": 5, "Crude fat": 1, ME: 43 } }
};

export const foodFormulas: FoodFormula[] = [
    {
        "id": "019bc0a1-fb40-7cce-b50e-aa3acbf40983",
        "name": "C-RiceChicken-P1",
        "compositions": [
            "chicken"
        ],
        "ingredients": [
            {
                "rawmatId": "019bbb28-00d2-755b-8336-3503d9e5dc3c",
                "percentAmount": 65.485
            },
            {
                "rawmatId": "019bbb28-00d4-755b-8336-70ddc9d6843e",
                "percentAmount": 30
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-a78f1f772d1c",
                "percentAmount": 2
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-b37295de7c6d",
                "percentAmount": 1
            },
            {
                "rawmatId": "019bbb28-00e2-755b-8338-a31d5c9961fa",
                "percentAmount": 0.35
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-c1677dec5973",
                "percentAmount": 0.27
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-d284499f173e",
                "percentAmount": 0.4
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-e0bc966c8177",
                "percentAmount": 0.2
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8338-f1b19aa683f9",
                "percentAmount": 0.1
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8339-05408c7a9734",
                "percentAmount": 0.06
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8339-17af9d4e4735",
                "percentAmount": 0.002
            },
            {
                "rawmatId": "019bbb28-00e6-755b-8339-505c735b9d99",
                "percentAmount": 0.001
            },
            {
                "rawmatId": "019bbb28-00e8-755b-8339-873ec0f04b93",
                "percentAmount": 0.002
            },
            {
                "rawmatId": "019bbb28-00e9-755b-8339-a708bbb369d6",
                "percentAmount": 0.03
            },
            {
                "rawmatId": "019bbb28-00ed-755b-833a-41020218a732",
                "percentAmount": 0.1
            }
        ],
        "isDeleted": false,
        "createdAt": "2026-01-15T07:50:00.943Z",
        "updatedAt": "2026-01-15T07:50:00.943Z",
        "deletedAt": null
    },
    {
        "id": "019bc0a1-fb48-7cce-b50e-bcc1b73ddf7f",
        "name": "B-RiceChicken-P1",
        "compositions": [
            "chicken"
        ],
        "ingredients": [
            {
                "rawmatId": "019bbb28-00d2-755b-8336-3503d9e5dc3c",
                "percentAmount": 65.485
            },
            {
                "rawmatId": "019bbb28-00d4-755b-8336-70ddc9d6843e",
                "percentAmount": 30
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-a78f1f772d1c",
                "percentAmount": 2
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-b37295de7c6d",
                "percentAmount": 1
            }
        ],
        "isDeleted": false,
        "createdAt": "2026-01-15T07:50:00.943Z",
        "updatedAt": "2026-01-15T07:50:00.943Z",
        "deletedAt": null
    },
    {
        "id": "019bc0a1-fb44-7cce-b50e-b2a8c3005f55",
        "name": "C-RiceChicken-P2",
        "compositions": [
            "chicken"
        ],
        "ingredients": [
            {
                "rawmatId": "019bbb28-00d2-755b-8336-3503d9e5dc3c",
                "percentAmount": 85.485
            },
            {
                "rawmatId": "019bbb28-00d4-755b-8336-70ddc9d6843e",
                "percentAmount": 10
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-a78f1f772d1c",
                "percentAmount": 2
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-b37295de7c6d",
                "percentAmount": 1
            },
            {
                "rawmatId": "019bbb28-00e2-755b-8338-a31d5c9961fa",
                "percentAmount": 0.35
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-c1677dec5973",
                "percentAmount": 0.16
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-d284499f173e",
                "percentAmount": 0.15
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-e0bc966c8177",
                "percentAmount": 0.3
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8338-f1b19aa683f9",
                "percentAmount": 0.1
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8339-05408c7a9734",
                "percentAmount": 0.06
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8339-17af9d4e4735",
                "percentAmount": 0.002
            },
            {
                "rawmatId": "019bbb28-00e6-755b-8339-505c735b9d99",
                "percentAmount": 0.001
            },
            {
                "rawmatId": "019bbb28-00e8-755b-8339-873ec0f04b93",
                "percentAmount": 0.002
            },
            {
                "rawmatId": "019bbb28-00e9-755b-8339-a708bbb369d6",
                "percentAmount": 0.03
            },
            {
                "rawmatId": "019bbb28-00ed-755b-833a-41020218a732",
                "percentAmount": 0.1
            }
        ],
        "isDeleted": false,
        "createdAt": "2026-01-15T07:50:00.943Z",
        "updatedAt": "2026-01-15T07:50:00.943Z",
        "deletedAt": null
    },
    {
        "id": "019bc0a1-fb50-7cce-b50e-cd2d0f720211",
        "name": "B-RiceChicken-P2",
        "compositions": [
            "chicken"
        ],
        "ingredients": [
            {
                "rawmatId": "019bbb28-00d2-755b-8336-3503d9e5dc3c",
                "percentAmount": 85.485
            },
            {
                "rawmatId": "019bbb28-00d4-755b-8336-70ddc9d6843e",
                "percentAmount": 10
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-a78f1f772d1c",
                "percentAmount": 2
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-b37295de7c6d",
                "percentAmount": 1
            }
        ],
        "isDeleted": false,
        "createdAt": "2026-01-15T07:50:00.943Z",
        "updatedAt": "2026-01-15T07:50:00.943Z",
        "deletedAt": null
    },
    {
        "id": "019bc0a1-fbaa-7cce-b50f-5fd05cd2c3b5",
        "name": "C-RiceDuck-P1",
        "compositions": [
            "duck"
        ],
        "ingredients": [
            {
                "rawmatId": "019bbb28-00d2-755b-8336-3503d9e5dc3c",
                "percentAmount": 85.135
            },
            {
                "rawmatId": "019bbb28-00d5-755b-8336-a4f558b5be26",
                "percentAmount": 10
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-a78f1f772d1c",
                "percentAmount": 2
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-b37295de7c6d",
                "percentAmount": 1
            },
            {
                "rawmatId": "019bbb28-00e2-755b-8338-a31d5c9961fa",
                "percentAmount": 0.35
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-c1677dec5973",
                "percentAmount": 0.18
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-d284499f173e",
                "percentAmount": 0.65
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-e0bc966c8177",
                "percentAmount": 0.4
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8338-f1b19aa683f9",
                "percentAmount": 0.1
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8339-05408c7a9734",
                "percentAmount": 0.07
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8339-17af9d4e4735",
                "percentAmount": 0.002
            },
            {
                "rawmatId": "019bbb28-00e6-755b-8339-505c735b9d99",
                "percentAmount": 0.001
            },
            {
                "rawmatId": "019bbb28-00e8-755b-8339-873ec0f04b93",
                "percentAmount": 0.002
            },
            {
                "rawmatId": "019bbb28-00e9-755b-8339-a708bbb369d6",
                "percentAmount": 0.03
            },
            {
                "rawmatId": "019bbb28-00ed-755b-833a-41020218a732",
                "percentAmount": 0.08
            }
        ],
        "isDeleted": false,
        "createdAt": "2026-01-15T07:50:00.943Z",
        "updatedAt": "2026-01-15T07:50:00.943Z",
        "deletedAt": null
    },
    {
        "id": "019bc0a1-fba6-7cce-b50f-539f74dabf13",
        "name": "B-RiceDuck-P1",
        "compositions": [
            "duck"
        ],
        "ingredients": [
            {
                "rawmatId": "019bbb28-00d2-755b-8336-3503d9e5dc3c",
                "percentAmount": 85.135
            },
            {
                "rawmatId": "019bbb28-00d5-755b-8336-a4f558b5be26",
                "percentAmount": 10
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-a78f1f772d1c",
                "percentAmount": 2
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-b37295de7c6d",
                "percentAmount": 1
            }
        ],
        "isDeleted": false,
        "createdAt": "2026-01-15T07:50:00.943Z",
        "updatedAt": "2026-01-15T07:50:00.943Z",
        "deletedAt": null
    },
    {
        "id": "019bc0a1-fc8f-7cce-b510-08b0935fd9af",
        "name": "C-RiceBeef-P1",
        "compositions": [
            "beef"
        ],
        "ingredients": [
            {
                "rawmatId": "019bbb28-00d2-755b-8336-3503d9e5dc3c",
                "percentAmount": 84.652
            },
            {
                "rawmatId": "019bbb28-00d5-755b-8336-c4ca15db122f",
                "percentAmount": 10
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-a78f1f772d1c",
                "percentAmount": 2.4
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-b37295de7c6d",
                "percentAmount": 1.2
            },
            {
                "rawmatId": "019bbb28-00e2-755b-8338-a31d5c9961fa",
                "percentAmount": 0.35
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-c1677dec5973",
                "percentAmount": 0.2
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-d284499f173e",
                "percentAmount": 0.6
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-e0bc966c8177",
                "percentAmount": 0.3
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8338-f1b19aa683f9",
                "percentAmount": 0.1
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8339-05408c7a9734",
                "percentAmount": 0.07
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8339-17af9d4e4735",
                "percentAmount": 0.002
            },
            {
                "rawmatId": "019bbb28-00e6-755b-8339-505c735b9d99",
                "percentAmount": 0.001
            },
            {
                "rawmatId": "019bbb28-00e8-755b-8339-873ec0f04b93",
                "percentAmount": 0.005
            },
            {
                "rawmatId": "019bbb28-00e9-755b-8339-a708bbb369d6",
                "percentAmount": 0.04
            },
            {
                "rawmatId": "019bbb28-00ed-755b-833a-41020218a732",
                "percentAmount": 0.08
            }
        ],
        "isDeleted": false,
        "createdAt": "2026-01-15T07:50:00.943Z",
        "updatedAt": "2026-01-15T07:50:00.943Z",
        "deletedAt": null
    },
    {
        "id": "019bc0a1-fc93-7cce-b510-1269fd4826f3",
        "name": "B-RiceBeef-P1",
        "compositions": [
            "beef"
        ],
        "ingredients": [
            {
                "rawmatId": "019bbb28-00d2-755b-8336-3503d9e5dc3c",
                "percentAmount": 84.652
            },
            {
                "rawmatId": "019bbb28-00d5-755b-8336-c4ca15db122f",
                "percentAmount": 10
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-a78f1f772d1c",
                "percentAmount": 2.4
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-b37295de7c6d",
                "percentAmount": 1.2
            }
        ],
        "isDeleted": false,
        "createdAt": "2026-01-15T07:50:00.943Z",
        "updatedAt": "2026-01-15T07:50:00.943Z",
        "deletedAt": null
    },
    {
        "id": "019bc0a1-fcf4-7cce-b510-ab87a69222eb",
        "name": "C-RicePork-P1",
        "compositions": [
            "pork"
        ],
        "ingredients": [
            {
                "rawmatId": "019bbb28-00d2-755b-8336-3503d9e5dc3c",
                "percentAmount": 85.702
            },
            {
                "rawmatId": "019bbb28-00d6-755b-8336-f4a374eb27c9",
                "percentAmount": 10
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-a78f1f772d1c",
                "percentAmount": 1.8
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-b37295de7c6d",
                "percentAmount": 0.8
            },
            {
                "rawmatId": "019bbb28-00e2-755b-8338-a31d5c9961fa",
                "percentAmount": 0.35
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-c1677dec5973",
                "percentAmount": 0.25
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-d284499f173e",
                "percentAmount": 0.5
            },
            {
                "rawmatId": "019bbb28-00e4-755b-8338-e0bc966c8177",
                "percentAmount": 0.3
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8338-f1b19aa683f9",
                "percentAmount": 0.1
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8339-05408c7a9734",
                "percentAmount": 0.07
            },
            {
                "rawmatId": "019bbb28-00e5-755b-8339-17af9d4e4735",
                "percentAmount": 0.002
            },
            {
                "rawmatId": "019bbb28-00e6-755b-8339-505c735b9d99",
                "percentAmount": 0.001
            },
            {
                "rawmatId": "019bbb28-00e8-755b-8339-873ec0f04b93",
                "percentAmount": 0.005
            },
            {
                "rawmatId": "019bbb28-00e9-755b-8339-a708bbb369d6",
                "percentAmount": 0.04
            },
            {
                "rawmatId": "019bbb28-00ed-755b-833a-41020218a732",
                "percentAmount": 0.08
            }
        ],
        "isDeleted": false,
        "createdAt": "2026-01-15T07:50:00.943Z",
        "updatedAt": "2026-01-15T07:50:00.943Z",
        "deletedAt": null
    },
    {
        "id": "019bc0a1-fd07-7cce-b510-b9470547c14a",
        "name": "B-RicePork-P1",
        "compositions": [
            "pork"
        ],
        "ingredients": [
            {
                "rawmatId": "019bbb28-00d2-755b-8336-3503d9e5dc3c",
                "percentAmount": 85.702
            },
            {
                "rawmatId": "019bbb28-00d6-755b-8336-f4a374eb27c9",
                "percentAmount": 10
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-a78f1f772d1c",
                "percentAmount": 1.8
            },
            {
                "rawmatId": "019bbb28-00db-755b-8337-b37295de7c6d",
                "percentAmount": 0.8
            }
        ],
        "isDeleted": false,
        "createdAt": "2026-01-15T07:50:00.943Z",
        "updatedAt": "2026-01-15T07:50:00.943Z",
        "deletedAt": null
    }
];
