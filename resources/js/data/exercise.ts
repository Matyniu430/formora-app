import { DropdownBtnConfig, ExerciseType } from "@/types";

export const exerciseMovementPatterns = ["hip hinge", "squat", "horizontal push", "vertical push", "horizontal pull", "vertical pull", "wykrok", "rotacja/antyrotacja"];
export const exerciseNervousLoads = ["niskie", "średnie", "wysokie"];
export const exerciseMuscleGroups = ["klatka piersiowa", "przedni akton barku", "tylni akton barku", "mięśnie czworogłowe ud", "mięśnie dwugłowe ud", "łydki", "biceps", "triceps", "mięśnie najszersze grzbietu", "mięśnie czworoboczne", "mięśnie brzucha", "mięsień zębaty przedni"]
export const defaultExerciseTypes: ExerciseType[] = ["złożone", "izolowane"];
export const testExerciseTypes: ExerciseType[] = ["siła", "mobilność"];
export const weakLinkMuscleGroups = [
    "zginacze bioder",
    "grupa kulszowo-goleniowa",
    "pośladkowy wielki",
    "przywodziciele",
    "pośladkowy mały i wielki",
    "zębaty przedni",
    "stożek rotatorów"
];

export const weakLinksDropdownConfigs: DropdownBtnConfig[] = [
    {
        label: "grupa mięśniowa",
        list: [
            "zginacze bioder",
            "grupa kulszowo-goleniowa",
            "pośladkowy wielki",
            "przywodziciele",
            "pośladkowy mały i wielki",
            "zębaty przedni",
            "stożek rotatorów"
        ]
    },
    {
        label: "typ",
        list: testExerciseTypes
    }
]

export const activityTypeMets =
    [
        2.3,
        3.0,
        3.0,
        3.5,
        3.5,
        3.5,
        3.6,
        4.0,
        4.0,
        4.0,
        4.0,
        4.3,
        4.5,
        5.0,
        5.0,
        5.0,
        5.0,
        6.0,
        6.0,
        6.4,
        7.0,
        7.0,
        7.0,
        7.3,
        8.0,
        8.0,
        8.0,
        8.0,
        8.0,
        8.8,
        9.0,
        9.0,
        9.5,
        11.0,
        12.0,
        14.0,
        14.0
    ]

export const activityTypes = [
    "Zakupy",
    "Chód / Spacer",
    "Ćwiczenia Tai-Chi",
    "Siłownia",
    "Stretching, yoga",
    "Sprzątanie mieszkania",
    "Chód (5 km/h)",
    "Aerobik (w wodzie)",
    "Jazda na rowerze (rekreacynie)",
    "Siatkówka (rekreacyjnie)",
    "Steping (tempo wolne)",
    "Golf",
    "Gimnastyka rekreacyjna",
    "Balet",
    "Chód (7 km/h)",
    "Steping (tempo szybkie)",
    "Tenis (rekreacyjnie)",
    "Jazda na nartach zjazdowych",
    "Wędrowanie",
    "Wchodzenie po schodach",
    "Aerobik (poziom zaawansowany)",
    "Koszykówka",
    "Taniec (intensywny)",
    "Tenis (zawodowo)",
    "Jazda na rowerze (20 km/h)",
    "Jazda na nartach biegowych",
    "Koszykówka (zawodowo)",
    "Siatkówka (zawodowo)",
    "Squash (rekreacynie)",
    "Bieganie (wolno - 7,5 km/h)",
    "Boks (sparing)",
    "Squash (zawodowo)",
    "Skakanka (rekreacynie)",
    "Skakanka (ostro)",
    "Bieganie (szybko - 12 km/h)",
    "Bieganie (b. szybko - 15 km/h)",
    "Jazda na rowerze górskim"
];
