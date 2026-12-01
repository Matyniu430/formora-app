import { FileSource, SetCrudInfo } from "@/types";

export const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFile: React.Dispatch<React.SetStateAction<FileSource>> | React.Dispatch<React.SetStateAction<File | null>>,
    setCrudInfo: SetCrudInfo,
) => {
    const file = e.target.files?.[0];
    if (file) {

        const maxSizeMB = 20;
        const maxSizeBytes = maxSizeMB * 1024 * 1024;

        if (file.size > maxSizeBytes) {
            setCrudInfo("plik jest zbyt duży (maks. 20mb)");
            return;
        }

        setFile(file);
    }
};
