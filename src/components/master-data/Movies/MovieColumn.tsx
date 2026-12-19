"use client"

import { createColumnHelper } from "@tanstack/react-table";
import { type DataTableFeatures } from "@/components/updated-ui/tables/data-table-features";
import CustomButton from "@/components/updated-ui/CustomButton";

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

import { Language } from "../Language/LanguageColumns";


// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type Movie = {
    id: string
    name: string
    synopsis: string
    release_date: Date;
    poster: string;
    poster_url: string;
    language_id: string;
    language: Language
}

// Use `accessor` for data columns and `display` for columns without one.
const columnHelper = createColumnHelper<DataTableFeatures, Movie>()

export const columns = columnHelper.columns([
    columnHelper.accessor("id", {
        header: "ID",
    }),
    columnHelper.accessor("name", {
        header: "Name",
    }),
    columnHelper.accessor("synopsis", {
        header: "Synopsis",
        cell: ({ row }) => {
            const synopsis: string = row.getValue("synopsis")

            return (
                <Tooltip>
                    <TooltipTrigger render={<div>
                        {synopsis.length > 10 ? synopsis.slice(0, synopsis.lastIndexOf(' ', 20)) + '...' : synopsis}
                    </div>} />
                    <TooltipContent>
                        <p>{synopsis}</p>
                    </TooltipContent>
                </Tooltip>
            )
        }
    }),
    columnHelper.accessor("language", {
        header: "Language",
        cell: ({ row }) => {
            const language: Language = row.getValue("language")

            return (
                <div>{language?.name}</div>
            )
        }
    }),
    columnHelper.accessor("release_date", {
        header: "Release Date",
    }),
    columnHelper.accessor("poster_url", {
        header: "Poster",
        cell: ({ row }) => {
            const _poster: string = row.getValue("poster_url")

            const pictureUrl = `${process.env.NEXT_PUBLIC_BASE_URL}${_poster}`

            return (
                <CustomButton variant="link" onClick={() => { window.open(pictureUrl, "_blank") }}>Open</CustomButton>
            )
        }
    })
])
