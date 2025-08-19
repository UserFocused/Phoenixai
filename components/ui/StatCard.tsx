import { Card, CardContent } from "./card";
import { motion } from "framer-motion";

interface StatCardProps {
	title: string;
	value: string | number;
	icon: any;
	iconColor?: string;
	iconTextColor?: string;
	valuePrefix?: string;
	className?: string;
	delay?: number;
}

export default function StatCard({
	title,
	value,
	icon: Icon,
	iconColor = "bg-blue-100",
	iconTextColor = "text-blue-600",
	valuePrefix = "",
	className = "",
	delay = 0,
}: StatCardProps) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay }}
			className={className}
		>
			<Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-200">
				<CardContent className="p-6">
					<div className="flex items-center justify-between">
						<div className="flex-1">
							<p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
							<p className="text-2xl font-bold text-gray-900 tracking-tight">
								{valuePrefix}
								{typeof value === "number" ? value.toLocaleString() : value}
							</p>
						</div>
						<div
							className={`w-11 h-11 ${iconColor} rounded-2xl flex items-center justify-center flex-shrink-0 ml-4`}
						>
							<Icon className={`w-5 h-5 ${iconTextColor}`} />
						</div>
					</div>
				</CardContent>
			</Card>
		</motion.div>
	);
}
