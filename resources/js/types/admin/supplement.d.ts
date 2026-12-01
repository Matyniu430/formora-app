export interface AdminSupplement {
    id: number,
    name: string,
    imageFileSource: FileSource
    effects: string,
    dosage: string,
    applyTime: string,
    howToUse: string,
    [key: string]: any
}

export type AdminUpdatedSupplement = {
    customerId: number,
    supplementIds: AdminSupplementId[]
}

export type AdminSupplementId = number;

export type RequiredAdminSupplement = Omit<AdminSupplement,'id'>

export type BareAdminSupplement = {
    id: number,
    name: string
}

