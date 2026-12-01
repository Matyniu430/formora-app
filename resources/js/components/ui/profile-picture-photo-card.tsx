import { useState } from "react";
import ActionBtn from "./action-btn";
import PhotoCard from "./photo-card";
import { FileSource, SetCrudInfo, SetIsLoading } from "@/types";
import { adminBaseURL, post } from "@/lib/fetch";

interface ProfilePicturePhotoCardProps {
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo,
    profilePicUrl: string | null
}

export default function ProfilePicturePhotoCard({
    setIsLoading,
    setCrudInfo,
    profilePicUrl
} : ProfilePicturePhotoCardProps) {
    const [imageFile, setImageFile] = useState<FileSource>(profilePicUrl);
    const isDisabled = !imageFile || typeof (imageFile) === "string";
    const btnClasses = isDisabled ? "cursor-not-allowed bg-btn-blocked" : "";
    const setProfilePic = async () => {
        const formData = new FormData();
        formData.append('profile-picture-file-source', imageFile as File);
        setIsLoading(true);
        await post({
            url: `${adminBaseURL}settings/store-profile-pic`,
            body: formData,
            method: "POST"
        });
        setCrudInfo("zaktualizowano zdjęcie profilowe");
        setIsLoading(false);
    }
    return (
        <div className="card flex flex-col gap-2">
            <PhotoCard
                heading="zdjęcie profilowe"
                imageFile={imageFile}
                setCrudInfo={setCrudInfo}
                setImageFile={setImageFile}
            />
            <ActionBtn
                disabled={imageFile === null ? true : false}
                className={`max-w-[fit-content] ${btnClasses}`}
                text="zapisz"
                action={setProfilePic}
            />
        </div>
    )
}