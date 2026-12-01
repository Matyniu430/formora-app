import { FetchReturnT } from "@/types";
import { AdminExerciseModalType, AdminTestExercise } from "@/types/admin/exercise";

type DeleteApiFunc<T> = (id: number, type?: AdminExerciseModalType) => FetchReturnT;

interface DeleteItemOptions<T> {
    apiFunc: DeleteApiFunc<T>;
    id: number;
    itemName?: string;
    type?: AdminExerciseModalType;
    items: T[];
    setItems: (items: T[]) => void;
    setIsLoading: (loading: boolean) => void;
    setCrudInfo: (msg: string) => void;
}

type ItemToDeleteT<T> = T & { id: any };

export async function handleDeleteItem<T>({
    apiFunc,
    id,
    type,
    itemName = '',
    items,
    setItems,
    setIsLoading,
    setCrudInfo,
}: DeleteItemOptions<ItemToDeleteT<T>>): Promise<void> {
    try {
        setIsLoading(true);
        const res = await apiFunc(id, type);
        setIsLoading(false);
        if (res === true) {
            const itemsArr = [...items];
            const itemToDeleteIndex = items.findIndex(i => i.id === id);
            if (type !== 'default-exercise') {
                let weakLinkExercise = items[itemToDeleteIndex] as ItemToDeleteT<T> & { innerExercises: AdminTestExercise[] };
                const innerExercises = weakLinkExercise.innerExercises;
                for (const innerExercise of innerExercises) {
                    const innerExerciseItem = itemsArr.find(i => i.id === innerExercise.id);
                    const weakLinkInnerExerciseItem = innerExerciseItem as ItemToDeleteT<T> & { innerExercises: AdminTestExercise[] };
                    if (weakLinkInnerExerciseItem.innerExercises.length === 1) {
                        const innerExerciseToDeleteIndex = itemsArr.findIndex(i => i.id === weakLinkExercise.innerExercises[0].id!);
                        itemsArr.splice(innerExerciseToDeleteIndex,1);
                    }
                }
            }
            itemsArr.splice(itemToDeleteIndex - 1,1);
            setItems(itemsArr);
            setCrudInfo(`usunięto element - ${itemName}`);
        } else {
            setCrudInfo(res as string);
        }
    } catch (error) {
        setIsLoading(false);
        setCrudInfo("wystąpił błąd przy usuwaniu");
    }
}