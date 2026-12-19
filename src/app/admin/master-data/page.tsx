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
import Languages from "@/components/master-data/Language/Languages";

export default function MasterData() {
    return (
        <Card className="min-h-screen p-8">

            <Tabs defaultValue="language" className="w-auto">
                <TabsList className="w-auto">
                    <TabsTrigger value="language">Language</TabsTrigger>
                    <TabsTrigger value="genres">Genres</TabsTrigger>
                    <TabsTrigger value="roles">Roles</TabsTrigger>
                </TabsList>
                <TabsContent value="language">
                    <Languages />
                </TabsContent>
                <TabsContent value="genres">
                    <Genres />
                </TabsContent>
                <TabsContent value="roles">
                    <Roles />
                </TabsContent>
            </Tabs>

        </Card >
    )
}

