"use client"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { useParams } from 'next/navigation';

import ProfileRoles from "@/components/master-data/Profile/ProfileRole/ProfileRole";

export default function ProfileRole() {
    const params = useParams<{ profile_id: string }>();

    return (
        <Card className="min-h-screen p-8">
            <CardHeader>
                <CardTitle>Profile Role</CardTitle>
            </CardHeader>

            <CardContent>
                <ProfileRoles />
            </CardContent>
        </Card >
    )
}

