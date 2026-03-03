"use client";

export default function StatCards({statCards}: {statCards: any[]}) {
    return (
        <>
        {statCards.map((card, index) => {
            const Icon = card.icon;
            return (
                <div
                    key={index}
                    className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-medium mb-1">{card.title}</p>
                            <p className="text-2xl font-bold text-gray-800">{card.value}</p>
                        </div>
                        <div className={`${card.color} p-3 rounded-lg`}>
                            <Icon className="h-6 w-6 text-white" />
                        </div>
                    </div>
                </div>
            );
        })}
        </>
    );
}