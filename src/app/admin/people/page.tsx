import Profiles from "@/components/master-data/Profile/Profiles";


export default function People() {
    return (
        <div className="min-h-screen p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">People</h1>
            </div>

            <div>
                <Profiles></Profiles>
            </div>
        </div>
    )
}
