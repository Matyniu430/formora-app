import { Link } from "@inertiajs/react";
import { House, Dumbbell, Apple, PillBottle, GaugeCircle, LinkIcon, Settings, UserRound, Store, GalleryVerticalEnd, Icon, IconNode, Menu } from "lucide-react";
import { useState } from "react";
import { useWindowSize } from "@uidotdev/usehooks";
import whiteFullLogo from '../../../images/full-logo-white.svg';

export type SidebarVariant = "admin" | "client";

type NavLink = {
    name: string,
    href: string,
    icon: any
}

interface SidebarProps {
    navLinks?: NavLink[]
    variant: SidebarVariant
}

const clientNavLinks: NavLink[] = [
    {
        name: "przegląd",
        href: "/customer/dashboard",
        icon: House
    },
    {
        name: "trening",
        href: "/customer/training",
        icon: Dumbbell
    },
    {
        name: "dieta",
        href: "/customer/diet",
        icon: Apple
    },
    {
        name: "suplementacja",
        href: "/customer/supplementation",
        icon: PillBottle

    },
    {
        name: "atlas ćwiczeń",
        href: "/customer/exercises",
        icon: GalleryVerticalEnd
    },
    {
        name: "periodyzacja",
        href: "/customer/periodization",
        icon: GaugeCircle
    },
    {
        name: "słabe ogniwa",
        href: "/customer/weak-links",
        icon: LinkIcon
    },
    {
        name: "ustawienia",
        href: "/customer/settings",
        icon: Settings
    },
]

const adminNavLinks: NavLink[] = [
    {
        name: "użytkownicy",
        href: "/admin/users",
        icon: UserRound
    },
    {
        name: "ćwiczenia",
        href: "/admin/exercises",
        icon: Dumbbell
    },
    {
        name: "suplementy",
        href: "/admin/supplements",
        icon: PillBottle
    },
    {
        name: "testy i ćwiczenia słabych ogniw",
        href: "/admin/weak-links",
        icon: LinkIcon
    },
    {
        name: "ustawienia",
        href: "/admin/settings",
        icon: Settings
    },
]

export default function Sidebar({ navLinks, variant }: SidebarProps) {
    const [mobileNavToggle, setMobileNavToggle] = useState<boolean>(false);
    const size = useWindowSize();
    const screenWidth = size.width!;
    if (!navLinks) {
        variant === "client" ? navLinks = clientNavLinks : navLinks = adminNavLinks
    }
    return (
        <div className=" md:h-[100vh] overflow-y-scroll sidebar sticky z-[995] left-0 top-0 w-full md:w-64 flex flex-col gap-2 bg-sidebar-primary p-4">
            <div className="flex justify-between items-center relative pb-4 h-[48px]">
                <img src={whiteFullLogo} alt="formora logo" width="128" height="24"/>
                {screenWidth < 768 ? <Menu color="white" className="hover:cursor-pointer" size={32} onClick={() => { setMobileNavToggle(!mobileNavToggle) }} /> : null}
                <hr className="bg-white w-full absolute bottom-0 left-0 h-[2px]" />
            </div>
            <div className={`${mobileNavToggle === false && screenWidth < 768 ? "max-h-0 overflow-hidden" : " max-h-300 pt-4 pb-4"} flex flex-col duration-400 gap-y-4 linear`}>
                {navLinks.map((l, i) => (
                    <>
                        <div className="flex w-full items-center gap-x-8" key={`${l.name} - ${i}`}>
                            <l.icon color="white" size={20} />
                            <Link className="first-letter:uppercase text-md font-bold text-sidebar-primary-foreground" href={`${l.href}`}>{l.name}</Link>
                        </div>
                    </>
                ))}
            </div>
        </div>
    )
}
