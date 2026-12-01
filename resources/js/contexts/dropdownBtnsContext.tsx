import { createContext } from "react"

interface DropdownBtnsContextProps {
    items: any[],
    setItems: (key: string,value:string) => void,
    indexes: {
        label: string,
        key: string
    }[]
}

export const DropdownBtnsContext = createContext<DropdownBtnsContextProps | null>(null)