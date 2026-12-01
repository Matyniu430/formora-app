import { ModalAction } from "@/types";

export function createModalReducer<T extends string>() {
    return (state: Record<T, number | null>, action: ModalAction<T>): Record<T, number | null> => {
        switch (action.type) {
            case "SET_MODAL_INDEX":
                return {
                    ...state,
                    [action.payload.modal]: action.payload.index,
                };
            default:
                return state;
        }
    };
}

export function createSetModalToggle<T extends string>(
    dispatch: React.Dispatch<ModalAction<T>>
) {
    return (modal: T, index: number | null) => {
        dispatch({
            type: "SET_MODAL_INDEX",
            payload: {
                modal,
                index,
            },
        });
    };
}