import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import MovieGenres from "@/components/master-data/Movies/MovieGenre/MovieGenre";
import MovieRoles from "@/components/master-data/Movies/MovieRole/MovieRole";

export default function MovieDetail() {
    return (
        <Card className="min-h-screen p-8">
            <CardHeader>
                <CardTitle>Movie Detail</CardTitle>
            </CardHeader>

            <CardContent>

                <Tabs defaultValue="profile" className="w-auto">
                    <TabsList className="w-auto">
                        <TabsTrigger value="profile">Profile</TabsTrigger>
                        <TabsTrigger value="genres">Genres</TabsTrigger>
                    </TabsList>
                    <TabsContent value="profile">
                        <MovieRoles />
                    </TabsContent>
                    <TabsContent value="genres">
                        <MovieGenres />
                    </TabsContent>
                </Tabs>
            </CardContent>

        </Card >
    )
}

