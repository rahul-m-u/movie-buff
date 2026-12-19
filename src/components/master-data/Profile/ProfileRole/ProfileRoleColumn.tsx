"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { type DataTableFeatures } from "@/components/updated-ui/tables/data-table-features"

import { Profile } from "../ProfileColumn"
import { Role } from "../../Roles/RolesColumns"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type ProfileRole = {
    id: string
    role: Role
    profile: Profile
    role_id: string
    profile_id: string
}

// Use `accessor` for data columns and `display` for columns without one.
const columnHelper = createColumnHelper<DataTableFeatures, ProfileRole>()

export const columns = columnHelper.columns([
    columnHelper.accessor("id", {
        header: "ID",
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
