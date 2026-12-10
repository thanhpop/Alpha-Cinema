import instance from '@/config/axios';
import type { Movie, ShowingMovie } from '@/types/Movie';
import { mapPagedResult, toPagedParams, type PagedQuery, type PagedResult } from '@/types/Pagination';

type MovieDto = Omit<Movie, 'genres' | 'duration'> & {
    id: number | string;
    genres?: (string | { name?: string })[];
    duration?: number | string;
    originalLanguage?: string;
    original_language?: string;
    poster_path?: string;
    hasShowtimes?: boolean;
};

export type MoviePayload = Omit<Movie, 'id' | 'endDate'> & { endDate?: string | null };

function normalizeGenres(m: MovieDto): string[] {
    if (!m) return [];
    if (Array.isArray(m.genres))
        return m.genres
            .map((g) => (typeof g === 'string' ? g : g?.name))
            .filter((g): g is string => Boolean(g));
    return [];
}

function toMovie(m: MovieDto): Movie {
    return {
        id: Number(m.id),
        title: m.title,
        overview: m.overview,
        genres: normalizeGenres(m),
        duration: typeof m.duration === 'number' ? m.duration : (Number(m.duration) || 0),
        language: m.language ?? m.originalLanguage ?? m.original_language,
        releaseDate: m.releaseDate ?? undefined,
        releaseDateIso: m.releaseDateIso ?? undefined,
        endDate: m.endDate ?? undefined,
        endDateIso: m.endDateIso ?? undefined,
        ageRating: m.ageRating ?? undefined,
        poster: m.poster ?? m.poster_path,
        imdbId: m.imdbId ?? undefined,
        filmId: m.filmId ?? undefined,
        trailer: m.trailer ?? undefined,
    };
}

function toShowingMovie(m: MovieDto): ShowingMovie {
    return { ...toMovie(m), hasShowtimes: Boolean(m.hasShowtimes) };
}

export const movieService = {

    async getMovies(title?: string): Promise<Movie[]> {
        const params = title ? { title } : undefined;
        const res = await instance.get('/movie', { params },);
        const list = res.data.data;
        return list.map(toMovie);
    },
    async getNowShowing(): Promise<ShowingMovie[]> {
        const res = await instance.get('/movie/now-showing');
        return res.data.data.map(toShowingMovie);
    },
    async getComingSoon(): Promise<ShowingMovie[]> {
        const res = await instance.get('/movie/coming-soon');
        return res.data.data.map(toShowingMovie);
    },
    async getPaged(query: PagedQuery): Promise<PagedResult<Movie>> {
        const res = await instance.get('/movie/paged', { params: toPagedParams(query) });
        return mapPagedResult(res.data.data, toMovie);
    },
    async getMovieById(id: number) {
        const res = await instance.get(`/movie/${id}`);
        return toMovie(res.data.data);
    },

    async createMovie(payload: MoviePayload): Promise<Movie> {
        const res = await instance.post('/movie', payload);
        const movie = res.data.data;
        return toMovie(movie);
    },

    async updateMovie(id: number, payload: MoviePayload): Promise<Movie> {
        const body = { ...payload, id: Number(id) };
        const res = await instance.put(`/movie/${encodeURIComponent(String(id))}`, body);
        const movie = res.data.data;
        return toMovie(movie);
    },

    async deleteMovie(id: number): Promise<void> {
        await instance.delete(`/movie/${encodeURIComponent(String(id))}`);
    },
};

export default movieService;
