export const getNumValueOrUndefined = (val: string) => {
    const num = parseInt(val);
    if (isNaN(num)) {
        return undefined;
    }
    return num;
}
