

export default function People() {
    return (
        <div className="min-h-screen p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">People</h1>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    { title: "Total Users", value: "1,250" },
                    { title: "Users", value: "320" },
                    { title: "Contributors", value: "8,450" },
                    { title: "Admin Users", value: "2,890" },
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
    )
}
