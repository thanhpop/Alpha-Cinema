export interface Theater {
    id: number;
    name: string;
    location: string;
    roomCount: number;
    capacity: number;
}

export type TheaterPayload = Pick<Theater, "name" | "location">;
