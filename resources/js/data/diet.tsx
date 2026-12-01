import { InputProps } from "@/components/ui/input"
import { OptionInputProps } from "@/components/ui/option-input"
import { OptionInputPropsPartial } from "@/types"
import React from "react"

export const dishOptionInputs: InputProps[] = [{
    heading: "ilość kcal",
    placeholder: "wpisz ilość kalorii",
    value: "",
    ref: React.createRef<HTMLInputElement>(),
    err: null,
    type: "number",
},
{
    heading: "ilość węglowodanów",
    placeholder: "wpisz ilość węglowodanów w g",
    value: "",
    ref: React.createRef<HTMLInputElement>(),
    err: null,
    type: "number",
},
{
    heading: "ilość białka",
    placeholder: "wpisz ilość białka w g",
    value: "",
    ref: React.createRef<HTMLInputElement>(),
    err: null,
    type: "number",
},
{
    heading: "ilość tłuszczu",
    placeholder: "wpisz ilość tłuszczu w g",
    value: "",
    ref: React.createRef<HTMLInputElement>(),
    err: null,
    type: "number",
}]

export const incompleteDishImageFileInput: InputProps = {
    heading: "Zdjęcie",
    placeholder: "dodaj zdjęcie posiłku",
    value: "",
    ref: React.createRef<HTMLInputElement>(),
    err: null,
}

export const dietTypes = [
    "bezglutenowa",
    "ketogeniczna",
    "wegetariańska",
    "wegańska",
    "owowegetariańska",
    "lakto-wegetariańska",
    "pescetariańska",
    "paleo",
    "carnivore",
    "low FODMAP",
];

export const dietGoals = [
    "przyrost masy ciała",
    "redukcja masy ciała"
]

export const dietInfoOptionInputs: OptionInputPropsPartial[] = [{
    heading: "Rodzaj nowej diety",
    options: dietTypes,
    type: "single",
    err: null
}, {
    heading: "Cel nowej diety",
    options: dietGoals,
    type: "single",
    err: null
}];

export const spoonacularDietTypes = [
    'gluten free',
    'ketogenic',
    'vegetarian',
    'vegan',
    'ovo-vegetarian',
    'lacto-vegetarian',
    'pescetarian',
    'paleo',
    'primal',
    'low FODMAP'
]

export const intolerances = [
    'nabiał',
    'jajka',
    'gluten',
    'zboża',
    'orzeszki ziemne',
    'owoce morza',
    'sezam',
    'skorupiaki',
    'soja',
    'siarczyn',
    'orzechy drzewne',
    'pszenica'
];

export const spoonacularIntolerances = [
    'dairy',
    'egg',
    'gluten',
    'grain',
    'peanut',
    'seafood',
    'sesame',
    'shellfish',
    'soy',
    'sulfite',
    'tree nut',
    'wheat'
];

export const cuisines = [
    'afrykańska',
    'azjatycka',
    'amerykańska',
    'brytyjska',
    'kajunska',
    'karaibska',
    'chińska',
    'wschodnioeuropejska',
    'europejska',
    'francuska',
    'niemiecka',
    'grecka',
    'indyjska',
    'irlandzka',
    'włoska',
    'japońska',
    'żydowska',
    'koreańska',
    'latynoamerykańska',
    'śródziemnomorska',
    'meksykańska',
    'bliskowschodnia',
    'nordycka',
    'południowa',
    'hiszpańska',
    'tajska',
    'wietnamska'
];

export const spoonacularCuisines = [
    "african",
    "asian",
    "american",
    "british",
    "cajun",
    "caribbean",
    "chinese",
    "eastern european",
    "european",
    "french",
    "german",
    "greek",
    "indian",
    "irish",
    "italian",
    "japanese",
    "jewish",
    "korean",
    "latin american",
    "mediterranean",
    "mexican",
    "middle eastern",
    "nordic",
    "southern",
    "spanish",
    "thai",
    "vietnamese"
]