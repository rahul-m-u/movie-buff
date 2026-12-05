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
                    <Card>
                        <CardHeader>
                            <CardTitle>Profiles</CardTitle>
                            <CardDescription>
                                Generate and download your detailed reports. Export data in
                                multiple formats for analysis.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                            You have 5 reports ready and available to export.
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="movies">
                    <Card>
                        <CardHeader>
                            <CardTitle>Movies</CardTitle>
                            <CardDescription>
                                Manage your account preferences and options. Customize your
                                experience to fit your needs.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                            Configure notifications, security, and themes.
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

        </Card >
    )
}

