import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import Genres from "@/components/master-data/Genres/Genres"

export default function MasterData() {
    return (
        <Card className="min-h-screen p-8">

            <Tabs defaultValue="genres">
                <TabsList>
                    <TabsTrigger value="genres">Genres</TabsTrigger>
                    <TabsTrigger value="analytics">Analytics</TabsTrigger>
                    <TabsTrigger value="reports">Reports</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>
                <TabsContent value="genres">
                    {/* <Card> */}
                    {/* <CardContent className="text-sm text-muted-foreground"> */}
                    <Genres />
                    {/* </CardContent> */}
                    {/* </Card> */}
                </TabsContent>
                <TabsContent value="analytics">
                    <Card>
                        <CardHeader>
                            <CardTitle>Analytics</CardTitle>
                            <CardDescription>
                                Track performance and user engagement metrics. Monitor trends and
                                identify growth opportunities.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                            Page views are up 25% compared to last month.
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="reports">
                    <Card>
                        <CardHeader>
                            <CardTitle>Reports</CardTitle>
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
                <TabsContent value="settings">
                    <Card>
                        <CardHeader>
                            <CardTitle>Settings</CardTitle>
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

