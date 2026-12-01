import React, { useEffect, useState } from "react";
import { UpsertUserDietAction } from "./upsert-user-diet-modal";
import PlusToggleCard from "./plus-toggle-card";
import SearchSetDayItem, { } from "./search-set-day-training-exercise";
import { removePolishSigns } from "@/utils/formatters";
import { DietDishFilter, searchApi } from "@/api/search";
import { SearchBarModalItemT } from "./search-modal";
import DishFilter, { DishFilterInput } from "./dish-filter";
import DishFiltersContainer from "./dish-filters-container";
import ActionBtn from "./action-btn";
import { AdminDayDietDishModalToggleIndex, IndexedSearchBarAdminDish, SearchBarAdminDish } from "@/types/admin/diet";
import { spoonacularDietTypes } from "@/data/diet";

interface UpsertUserDietDishProps {
    isSelected: boolean,
    currentDayIndex: number,
    index: number,
    dispatch: React.Dispatch<UpsertUserDietAction>,
    allSearchBarDishes: SearchBarAdminDish[],
    indexedSearchBarDishes: IndexedSearchBarAdminDish[],
    selectedDietTypeIndex: number
}

type RequestDishFilterInput = DishFilterInput & { key: string };

export default function UpsertUserDietDish({
    isSelected,
    currentDayIndex,
    index,
    dispatch,
    allSearchBarDishes,
    indexedSearchBarDishes,
    selectedDietTypeIndex
}: UpsertUserDietDishProps) {
    const mapSearchBarItems = allSearchBarDishes.length > 0 ? true : false;
    const searchModalItems = mapSearchBarItems ? allSearchBarDishes.map(i => {
        return {
            id: i.dish.id,
            heading: i.dish.heading,
            isFullyFetched: false
        }
    }) : []

    const [initialSearchBarItems, setInitialSearchBarItems] = useState<SearchBarModalItemT[]>(searchModalItems);
    const [searchBarModalItems, setSearchBarModalItems] = useState<SearchBarModalItemT[]>(searchModalItems);
    const [selectedSpoonacularDietType,setSelectedSpoonacularDietType] = useState<string | undefined>(selectedDietTypeIndex !== -1 ? spoonacularDietTypes[selectedDietTypeIndex] : undefined);
    useEffect(() => {
        setSelectedSpoonacularDietType(spoonacularDietTypes[selectedDietTypeIndex]);
    },[selectedDietTypeIndex])
    const endpoint = `dishes/all`;
    const [searchValue, setSearchValue] = useState<string>('');
    const [isSearching,setIsSearching] = useState<boolean>(false);
    
    const getRecipeFilters = (i: RequestDishFilterInput[]) => {
        const arr: DietDishFilter[] = [];
        for (const inp of i) {
            const ref = inp.input.ref;
            if (ref.current) {
                if (ref.current.value) {
                    arr.push({
                        value: parseInt(ref.current.value),
                        key: inp.key.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase()
                    });
                }
            }
        }
        return arr;
    }
    
    const search = async () => {
        setIsSearching(true);
        const plainSearchValue = removePolishSigns(searchValue).toLowerCase().trim();
        await searchApi.getDBItems({
            searchValue: plainSearchValue,
            endpoint: `${endpoint}`,
            setSearchBarModalItems: setSearchBarModalItems,
            initialItems: initialSearchBarItems,
            setInitialItems: setInitialSearchBarItems,
            type: "diet",
            selectedDietType: selectedSpoonacularDietType,
            microNutrients: microNutrientFilterInputs.flatMap((i) => getRecipeFilters(i)),
            macroNutrients: macroNutrientFilterInputs.flatMap((i) => getRecipeFilters(i)),
            miscFilters: miscFilterInputs.flatMap((i) => getRecipeFilters(i)),
            searchBarItems: allSearchBarDishes
        });
        setIsSearching(false);
    }
    const [microNutrientFilterInputs, setMicroNutrientFilterInputs] = useState<RequestDishFilterInput[][]>([
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg miedzi", key: "minCopper" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg miedzi", key: "maxCopper" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg wapnia", key: "minCalcium" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg wapnia", key: "maxCalcium" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg choliny", key: "minCholine" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg choliny", key: "maxCholine" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg cholesterolu", key: "minCholesterol" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg cholesterolu", key: "maxCholesterol" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg fluoru", key: "minFluoride" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg fluoru", key: "maxFluoride" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> g tł. nasyconych", key: "minSaturatedFat" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< g tł. nasyconych", key: "maxSaturatedFat" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> IU wit. A", key: "minVitaminA" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< IU wit. A", key: "maxVitaminA" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg wit. C", key: "minVitaminC" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg wit. C", key: "maxVitaminC" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> µg wit. D", key: "minVitaminD" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< µg wit. D", key: "maxVitaminD" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg wit. E", key: "minVitaminE" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg wit. E", key: "maxVitaminE" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> µg wit. K", key: "minVitaminK" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< µg wit. K", key: "maxVitaminK" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg wit. B1", key: "minVitaminB1" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg wit. B1", key: "maxVitaminB1" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg wit. B2", key: "minVitaminB2" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg wit. B2", key: "maxVitaminB2" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg wit. B5", key: "minVitaminB5" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg wit. B5", key: "maxVitaminB5" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg wit. B3", key: "minVitaminB3" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg wit. B3", key: "maxVitaminB3" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg wit. B6", key: "minVitaminB6" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg wit. B6", key: "maxVitaminB6" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> µg wit. B12", key: "minVitaminB12" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< µg wit. B12", key: "maxVitaminB12" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> g błonnika", key: "minFiber" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< g błonnika", key: "maxFiber" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> µg folianów", key: "minFolate" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< µg folianów", key: "maxFolate" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> µg kw. foliowego", key: "minFolicAcid" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< µg kw. foliowego", key: "maxFolicAcid" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> µg jodu", key: "minIodine" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< µg jodu", key: "maxIodine" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg żelaza", key: "minIron" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg żelaza", key: "maxIron" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg magnezu", key: "minMagnesium" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg magnezu", key: "maxMagnesium" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg manganu", key: "minManganese" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg manganu", key: "maxManganese" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg fosforu", key: "minPhosphorus" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg fosforu", key: "maxPhosphorus" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg potasu", key: "minPotassium" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg potasu", key: "maxPotassium" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> µg selenu", key: "minSelenium" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< µg selenu", key: "maxSelenium" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg sodu", key: "minSodium" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg sodu", key: "maxSodium" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> g cukru", key: "minSugar" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< g cukru", key: "maxSugar" }
        ],
        [
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "> mg cynku", key: "minZinc" },
            { input: { heading: "", placeholder: "", value: "", err: null, type: "number", ref: React.createRef<HTMLInputElement>() }, text: "< mg cynku", key: "maxZinc" }
        ]
    ]);

    const macroNutrientFilterInputs: RequestDishFilterInput[][] = [
        [
            {
                input: {
                    heading: "",
                    placeholder: "",
                    value: "",
                    err: null,
                    type: "number",
                    ref: React.createRef<HTMLInputElement>(),
                },
                text: "> g węglowodanów",
                key: "minCarbs"
            },
            {
                input: {
                    heading: "",
                    placeholder: "",
                    value: "",
                    err: null,
                    type: "number",
                    ref: React.createRef<HTMLInputElement>(),
                },
                text: "< g węglowodanów",
                key: "maxCarbs"
            }
        ],
        [
            {
                input: {
                    heading: "",
                    placeholder: "",
                    value: "",
                    err: null,
                    type: "number",
                    ref: React.createRef<HTMLInputElement>(),
                },
                text: "> g białka",
                key: "minProtein"
            },
            {
                input: {
                    heading: "",
                    placeholder: "",
                    value: "",
                    err: null,
                    type: "number",
                    ref: React.createRef<HTMLInputElement>(),
                },
                text: "< g białka",
                key: "maxProtein"
            }
        ],
        [
            {
                input: {
                    heading: "",
                    placeholder: "",
                    value: "",
                    err: null,
                    type: "number",
                    ref: React.createRef<HTMLInputElement>(),
                },
                text: "> g tłuszczu",
                key: "minFat"
            },
            {
                input: {
                    heading: "",
                    placeholder: "",
                    value: "",
                    err: null,
                    type: "number",
                    ref: React.createRef<HTMLInputElement>(),
                },
                text: "< g tłuszczu",
                key: "maxFat"
            }
        ],
        [
            {
                input: {
                    heading: "",
                    placeholder: "",
                    value: "",
                    err: null,
                    type: "number",
                    ref: React.createRef<HTMLInputElement>(),
                },
                text: "> g tłuszczu nasyconego",
                key: "minSaturatedFat"
            },
            {
                input: {
                    heading: "",
                    placeholder: "",
                    value: "",
                    err: null,
                    type: "number",
                    ref: React.createRef<HTMLInputElement>(),
                },
                text: "< g tłuszczu",
                key: "maxSaturatedFat"
            }
        ],
        [
            {
                input: {
                    heading: "",
                    placeholder: "",
                    value: "",
                    err: null,
                    type: "number",
                    ref: React.createRef<HTMLInputElement>(),
                },
                text: "> g błonnika",
                key: "minFiber"
            },
            {
                input: {
                    heading: "",
                    placeholder: "",
                    value: "",
                    err: null,
                    type: "number",
                    ref: React.createRef<HTMLInputElement>(),
                },
                text: "< g błonnika",
                key: "maxFiber"
            }
        ]
    ];
    const miscFilterInputs: (RequestDishFilterInput & { heading: string })[][] = [
        [
            {
                input: {
                    heading: "",
                    placeholder: "",
                    value: "",
                    err: null,
                    type: "number",
                    ref: React.createRef<HTMLInputElement>()
                },
                text: "< minut",
                key: "maxPreperationTime",
                heading: "Czas przygotowania"
            }
        ]
    ]

    return (
        <>
            <PlusToggleCard
                isToggled={isSelected}
                text={`posiłek ${index + 1}`}
                setToggle={() => {
                    const updateSelectedModalIndex = (value: null | AdminDayDietDishModalToggleIndex) => {
                        dispatch({ type: "SET_SELECTED_DISH_MODAL_INDEX", payload: value })
                    }
                    !isSelected ? updateSelectedModalIndex({
                        dayIndex: currentDayIndex,
                        index: index
                    }) : updateSelectedModalIndex(null);
                }}
            />
            {isSelected && (
                <>
                    <SearchSetDayItem
                        allSearchBarItems={allSearchBarDishes}
                        searchValue={searchValue}
                        setSearchValue={setSearchValue}
                        searchBarModalItems={searchBarModalItems}
                        indexedSearchBarItems={indexedSearchBarDishes}
                        dayIndex={currentDayIndex}
                        index={index}
                        modalType="diet"
                        dispatch={dispatch}
                    />
                    <div className="card w-full flex flex-col gap-2">
                        {[
                            { heading: 'makroskładniki', inputs: macroNutrientFilterInputs },
                            { heading: 'mikroskładniki', inputs: microNutrientFilterInputs },
                        ].map(({ heading, inputs }, groupIndex) => (
                            <DishFiltersContainer heading={heading} key={heading}>
                                {inputs.map((inps, i) => (
                                    <DishFilter
                                        filterInputs={inps as DishFilterInput[]}
                                        key={`${groupIndex}-${i}`}
                                    />
                                ))}
                            </DishFiltersContainer>
                        ))}

                        {miscFilterInputs.map((inps, i) => (
                            <DishFiltersContainer heading={inps[i]?.heading ?? `misc-${i}`} key={`misc-${i}`}>
                                <DishFilter
                                    filterInputs={inps as DishFilterInput[]}
                                    key={`misc-filter-${i}`}
                                />
                            </DishFiltersContainer>
                        ))}

                        <ActionBtn disabled={isSearching ? true : undefined} action={() => { !isSearching ? search() : null }} text="szukaj" className="max-w-[fit-content]" />
                    </div>
                </>
            )}
        </>
    )
}