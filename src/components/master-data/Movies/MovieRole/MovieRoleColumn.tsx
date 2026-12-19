"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { type DataTableFeatures } from "@/components/updated-ui/tables/data-table-features"

import { Movie } from "../MovieColumn";
import { Role } from "../../Roles/RolesColumns";
import { Profile } from "../../Profile/ProfileColumn";

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type MovieRole = {
    id: string;
    movie: Movie;
    role: Role;
    profile: Profile;
    movie_id: string;
    role_id: string;
    profile_id: string;
}

// Use `accessor` for data columns and `display` for columns without one.
const columnHelper = createColumnHelper<DataTableFeatures, MovieRole>()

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
    columnHelper.accessor("role", {
        header: "Role",
        cell: ({ row }) => {
            const role: Role = row.getValue("role")

            return (
                <div>{role?.name}</div>
            )
        }
    }),
    columnHelper.accessor("profile", {
        header: "Profile",
        cell: ({ row }) => {
            const profile: Profile = row.getValue("profile")

            return (
                <div>{profile?.name}</div>
            )
        }
    }),
])
