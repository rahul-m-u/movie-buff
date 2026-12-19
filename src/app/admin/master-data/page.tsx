import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import Genres from "@/components/master-data/Genres/Genres";
import Roles from "@/components/master-data/Roles/Roles";
import Profiles from "@/components/master-data/Profile/Profiles";
import Movies from "@/components/master-data/Movies/Movies";

export default function MasterData() {
    return (
        <Card className="min-h-screen p-8">

            <Tabs defaultValue="genres" className="w-auto">
                <TabsList className="w-auto">
                    <TabsTrigger value="genres">Genres</TabsTrigger>
                    <TabsTrigger value="roles">Roles</TabsTrigger>
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                    <TabsTrigger value="movies">Movies</TabsTrigger>
                </TabsList>
                <TabsContent value="genres">
                    <Genres />
                </TabsContent>
                <TabsContent value="roles">
                    <Roles />
                </TabsContent>
                <TabsContent value="profile">
                    <Profiles />
                </TabsContent>
                <TabsContent value="movies">
                    <Movies />
                </TabsContent>
            </Tabs>

        </Card >
    )
}

