import CrudStatusInfoPopup from "@/components/ui/crud-status-info-popup";
import Heading from "@/components/ui/heading";
import LoadingOverlay from "@/components/ui/loading-overlay";
import ProfilePicturePhotoCard from "@/components/ui/profile-picture-photo-card";
import AppLayout from "@/layouts/app/app-layout";
import { useState } from "react";

type SettingsTypeUser = {
    profilePicUrl: string | null
}

interface SettingsProps {
    initialUser: SettingsTypeUser
}

export default function Settings({
    initialUser
}: SettingsProps) {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [crudInfo, setCrudInfo] = useState<string | undefined>();

    return (
        <AppLayout sidebarVariant="admin">
            <div className="flex relative flex-col gap-4">
                <Heading text="ustawienia" />
                <div className="xl:grid xl:grid-cols-[1fr_2fr_2fr] lg:gap-8 gap-4 flex flex-col">
                    <ProfilePicturePhotoCard
                        profilePicUrl={initialUser.profilePicUrl}
                        setIsLoading={setIsLoading}
                        setCrudInfo={setCrudInfo}
                    />
                </div>
                <LoadingOverlay isLoading={isLoading} />
                <CrudStatusInfoPopup
                    info={crudInfo}
                    setInfo={setCrudInfo}
                />
            </div>
        </AppLayout>
    )
}