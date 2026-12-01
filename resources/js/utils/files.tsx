import { FileSource, FormDataFile } from "@/types";

export function getFileErr(file: FileSource) {
    if (file === null) return "dodaj plik!";
    else return null;
}
