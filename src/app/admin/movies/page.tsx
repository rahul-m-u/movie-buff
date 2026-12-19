import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import Movies from "@/components/master-data/Movies/Movies";

export default function MoviesHomePage() {
    return (
        <Card className="min-h-screen p-8">
            <CardHeader>
                <CardTitle>
                    Movies
                </CardTitle>
            </CardHeader>

            <CardContent>
                <Movies />
            </CardContent>
        </Card >
    )
}

