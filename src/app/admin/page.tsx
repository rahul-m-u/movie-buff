
export default function AdminDashboard() {
    return (
        <div className="min-h-screen p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <p className="mt-2 text-sm text-zinc-400">
                    Welcome to MovieBuff administration.
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    { title: "Total Movies", value: "1,250" },
                    { title: "TV Shows", value: "320" },
                    { title: "Registered Users", value: "8,450" },
                    { title: "Reviews", value: "2,890" },
                ].map((item) => (
                    <div
                        key={item.title}
                        className="rounded-xl border border-white/10 bg-zinc-900 p-6"
                    >
                        <p className="text-sm text-zinc-400">{item.title}</p>
                        <h2 className="mt-3 text-3xl font-bold">{item.value}</h2>
                    </div>
                ))}
            </div>
        </div>
    );
}
