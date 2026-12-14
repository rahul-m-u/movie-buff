"use client"

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import CustomButton from "@/components/updated-ui/CustomButton"

import { createColumnHelper } from "@tanstack/react-table"

import { type DataTableFeatures } from "@/components/updated-ui/tables/data-table-features"
import { Target } from "lucide-react"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type Profile = {
    id: string
    name: string
    bio: string
    dob: Date
    address: string
    profile_picture: string
    profile_picture_url: string | null
}

// Use `accessor` for data columns and `display` for columns without one.
const columnHelper = createColumnHelper<DataTableFeatures, Profile>()

export const columns = columnHelper.columns([
    columnHelper.accessor("id", {
        header: "ID",
    }),
    columnHelper.accessor("name", {
        header: "Name",
    }),
    columnHelper.accessor("bio", {
        header: "Bio",
        cell: ({ row }) => {
            const bio: string = row.getValue("bio")

            return (
                <Tooltip>
                    <TooltipTrigger render={<div>
                        {bio.length > 10 ? bio.slice(0, bio.lastIndexOf(' ', 50)) + '...' : bio}
                    </div>} />
                    <TooltipContent>
                        <p>{bio}</p>
                    </TooltipContent>
                </Tooltip>
            )
        }
    }),
    columnHelper.accessor("dob", {
        header: "Name of Birth",
    }),
    columnHelper.accessor("address", {
        header: "Address",
    }),
    columnHelper.accessor("profile_picture_url", {
        header: "Profile Picture",
        cell: ({ row }) => {
            const profile_picture: string = row.getValue("profile_picture_url")

            const pictureUrl = `${process.env.NEXT_PUBLIC_BASE_URL}${profile_picture}`

            return (
                <CustomButton variant="link" onClick={() => { window.open(pictureUrl, "_blank") }}>Open</CustomButton>
            )
        }
    }),
])
