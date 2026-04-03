export function initObj<T>(cls: new () => T, values: Partial<T>): T {
    return Object.assign(new cls(), values);
}

/*
 * Reduce utility method
 */
export const sumArr = <T>(arr: T[], fn: (item: T) => number) =>
    arr.reduce((sum, item) => sum + fn(item), 0);