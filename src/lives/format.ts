const persianNumber = new Intl.NumberFormat("fa-IR", { useGrouping: false });
export const inPersian = (value: number) => persianNumber.format(value);

export const photoUrl = (id: string) => `/lives/${id}.webp`;
