import { SearchBarModalItemT } from "@/components/ui/search-modal";
import { SearchBarItem } from "@/components/ui/search-set-day-training-exercise";
import { SearchBarAdminDish } from "@/types/admin/diet";
import { SearchBarAdminExercise } from "@/types/admin/exercise";
import { getPlainValue } from "@/utils/formatters";
import { getCookie } from "@/utils/misc";

type SearchBarItemsType = "training" | "diet"

type GetDBItemsBaseProps = {
    searchValue: string,
    endpoint: string,
    setSearchBarModalItems: React.Dispatch<React.SetStateAction<SearchBarModalItemT[]>>,
    initialItems: SearchBarModalItemT[],
    searchBarItems: SearchBarItem[],
    setInitialItems: React.Dispatch<React.SetStateAction<SearchBarModalItemT[]>>
}

type TrainingGetDBItemsProps = GetDBItemsBaseProps & {
    type: "training"
}

export type DietDishFilter = {
    value: number,
    key: string
}

type DietGetDBItemsProps = GetDBItemsBaseProps & {
    type: "diet",
    microNutrients: DietDishFilter[],
    macroNutrients: DietDishFilter[],
    miscFilters: DietDishFilter[],
    selectedDietType: string | undefined
}

type GetDBItems = TrainingGetDBItemsProps | DietGetDBItemsProps;

interface GetFetchedItemsBySearchValue {
    searchValue: string,
    type: SearchBarItemsType,
    searchBarItems: SearchBarItem[],
}

function extractSearchItem<T extends SearchBarItem>(
    item: T,
    type: 'training' | 'diet',
    searchValue: string
): SearchBarModalItemT | null {
    const data = type === 'training'
        ? (item as SearchBarAdminExercise).exercise
        : (item as SearchBarAdminDish).dish;

    return getPlainValue(data.heading).includes(searchValue)
        ? {
            heading: data.heading,
            isFullyFetched: true,
            id: data.id
        }
        : null;
}

export const searchApi = {
    getFetchedItemsBySearchValue: ({
        searchValue,
        type,
        searchBarItems
    }: GetFetchedItemsBySearchValue) => {
        return [...searchBarItems].map(i => {
            const result = extractSearchItem(i, type, searchValue);
            return result;
        }).filter(i => i !== null);
    },
    getDBItems: async (props: GetDBItems) => {
        const {
            searchValue,
            endpoint,
            setSearchBarModalItems,
            initialItems,
            setInitialItems,
            type,
            searchBarItems,
        } = props;
        if (searchValue) {
            const fetchedItemsArr = searchApi.getFetchedItemsBySearchValue({
                searchValue: searchValue,
                type: type,
                searchBarItems: searchBarItems
            });
            if (fetchedItemsArr.length > 0) {
                setSearchBarModalItems(fetchedItemsArr as SearchBarModalItemT[]);
                return;
            }
        }
        const formData = new FormData();
        formData.append("query", searchValue);
        formData.append("limit", '15');
        if (type === "diet") {
            const {
                macroNutrients,
                microNutrients,
                miscFilters,
                selectedDietType
            } = props;
            const filtersArr = [...macroNutrients, ...miscFilters, ...microNutrients];
            for (let i = 0; i < filtersArr.length; i++) {
                formData.append(filtersArr[i].key, filtersArr[i].value.toString());
            }
            if (selectedDietType) {
                formData.append('diet_type',selectedDietType);
            }
        }
        const XSRF_TOKEN = getCookie("XSRF-TOKEN");
        const res = await fetch(endpoint, {
            method: "POST",
            body: formData,
            headers: {
                "X-XSRF-Token": XSRF_TOKEN
            }
        });
        if (res.status === 200) {
            const data = await res.json() as {
                items: SearchBarModalItemT[]
            };
            if (data.items.length > 0) {
                setSearchBarModalItems(data.items)
                !searchValue && setInitialItems(data.items);
                return;
            }
            setSearchBarModalItems(initialItems);
        }
    }
}

