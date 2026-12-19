"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { type DataTableFeatures } from "@/components/updated-ui/tables/data-table-features"

import { Movie } from "../MovieColumn";
import { Genre } from "../../Genres/columns";

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type MovieGenre = {
    id: string;
    movie: Movie;
    genre: Genre;
    movie_id: string;
    genre_id: string;
}

// Use `accessor` for data columns and `display` for columns without one.
const columnHelper = createColumnHelper<DataTableFeatures, MovieGenre>()

export const columns = columnHelper.columns([
    columnHelper.accessor("id", {
        header: "ID",
    }),
    columnHelper.accessor("movie", {
        header: "Movie",
        cell: ({ row }) => {
            const movie: Movie = row.getValue("movie")

            return (
                <div>{movie?.name}</div>
            )
        }
    }),
    columnHelper.accessor("genre", {
        header: "Genre",
        cell: ({ row }) => {
            const genre: Genre = row.getValue("genre")

            return (
                <div>{genre?.name}</div>
            )
        }
    })
])
