export type Measurements = {
    heightCm: string,
    weightKg: string,
    chestCm: string,
    armCm: string,
    waistCm: string,
    hipsCm: string,
    thighCm: string,
    bodyFatPercentage: string
}

export type UserChatData = {
    message: string,
    index: number
}

export type BodyAnalysis = {
    previousImageUrl: string,
    currentImageUrl: string,
    possibleUpdateDateInDays: number
    content: string
}

export type CustomerMeasurements = {
    measurements: Measurements,
    customerId: number
}

export type OwnActivityMessageFetchReturnT = {
    msg: string | null
}

export type BaseWeakLinkExercise = {
    id: number,
    name: string,
    primaryMuscles: string[],
    type: string,
    details: string
    videoUrl: string,
}

export type OwnDietDayDish = {
    id?: number
    calories: number,
    carbohydrates: number,
    protein: number,
    fat: number
}

export type DishToChange = {
    heading: string,
    id: number,
}