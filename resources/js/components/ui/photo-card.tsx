import { FileSource, SetCrudInfo } from "@/types";
import { handleFileChange } from "@/utils/images";
import { Camera } from "lucide-react";
import { useRef } from "react";

interface PhotoCardProps {
    heading?: string,
    alignment?: "right",
    imageFile: FileSource,
    setImageFile: React.Dispatch<React.SetStateAction<FileSource>>,
    setCrudInfo: SetCrudInfo
}

export const getImgSrc = (image: FileSource) => {
    return typeof (image) === "string" ? image : URL.createObjectURL((image as Blob)!)
}

export default function PhotoCard({ heading, alignment, imageFile, setImageFile,setCrudInfo }: PhotoCardProps) {
     const fileInputRef = useRef<HTMLInputElement>(null);
    return (
        <div className="flex flex-col gap-2 justify-between">
            {heading ? <p className={`card-heading ${alignment === "right" ? "text-right" : ""}`}>{heading}</p> : null}
            <div className="card w-16 h-16 flex items-center justify-center cursor-pointer" onClick={() => { fileInputRef.current?.click() }}> 
                {imageFile && (
                    <img src={getImgSrc(imageFile)} className=" max-h-12 rounded shadow" />
                )}
                {!imageFile ? <Camera size={48} color="#FF3131" /> : null}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => { handleFileChange(e, setImageFile,setCrudInfo) }}
                    className="hidden"
                />
            </div>
        </div>
    )
}