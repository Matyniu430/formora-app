import { DropdownBtnConfig } from "@/types";
import DropdownBtn from "./dropdown-btn";
import { useContext, useEffect, useRef, useState } from "react";
import { DropdownBtnsContext } from "@/contexts/dropdownBtnsContext";

interface DropdownBtnsProps {
    dropdownConfigs: DropdownBtnConfig[]
}

interface ListProps {
    values: string[],
    label: string
}

export default function DropdownBtns({
    dropdownConfigs
}: DropdownBtnsProps) {
    const lists: ListProps[] = dropdownConfigs.map(cfg => {
        return {
            values: cfg.list,
            label: cfg.label
        }
    });

    const [indexes, setIndexes] = useState<number[]>(
        dropdownConfigs.map((c) => {
            return c.list.length;
        })
    );
    const dropdownContext = useContext(DropdownBtnsContext);

    const prevIndexesRef = useRef<number[]>(null);

    useEffect(() => {
        const prevIndexes = prevIndexesRef.current;

        if (!prevIndexes) {
            prevIndexesRef.current = indexes;
            return;
        }

        indexes.forEach((value, i) => {
            if (dropdownContext) {
                const list = [...lists][i];
                const key = dropdownContext.indexes.find(ind => ind.label === list.label)?.key;
                if (key) {
                    if (value !== prevIndexes[i]) {
                        if (value !== - 1) {
                            dropdownContext.setItems(key, list.values[value]);
                            return;
                        }
                        dropdownContext.setItems(key, "");
                    }
                }
            }
        });
        prevIndexesRef.current = indexes;
    }, [indexes]);

    return (
        <div className="flex gap-4 items-center flex-wrap">
            {dropdownConfigs.map((config, i) => (
                <DropdownBtn
                    key={config.label}
                    initialValue={config.label}
                    list={lists[i].values}
                    selectedIndex={indexes[i]}
                    setListIndex={(newIndex: number) => {
                        setIndexes(prev => {
                            const updated = [...prev];
                            updated[i] = newIndex;
                            return updated;
                        });
                    }}
                />
            ))}
        </div>
    )
}