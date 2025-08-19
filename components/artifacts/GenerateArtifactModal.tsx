import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { 
	X, 
	Sparkles,
	FileText,
	TrendingUp,
	Calculator,
	PieChart,
	Target,
	Shield
} from "lucide-react";

interface GenerateArtifactModalProps {
	onGenerate: (artifactType: string, customPrompt: string | null) => void;
	onCancel: () => void;
	isGenerating: boolean;
}

interface ArtifactType {
	id: string;
	title: string;
	description: string;
	icon: any;
	color: string;
}

export default function GenerateArtifactModal({ 
	onGenerate, 
	onCancel, 
	isGenerating 
}: GenerateArtifactModalProps) {
	const [selectedType, setSelectedType] = useState<string | null>(null);
	const [customPrompt, setCustomPrompt] = useState<string>("");

	const artifactTypes: ArtifactType[] = [
		{
			id: "financial_plan",
			title: "Financial Plan",
			description: "Comprehensive wealth building roadmap with actionable steps",
			icon: FileText,
			color: "bg-blue-100 text-blue-600"
		},
		{
			id: "investment_analysis",
			title: "Investment Analysis",
			description: "Portfolio optimization and investment recommendations",
			icon: TrendingUp,
			color: "bg-purple-100 text-purple-600"
		},
		{
			id: "budget_report",
			title: "Budget Report",
			description: "Spending analysis and budget optimization strategies",
			icon: Calculator,
			color: "bg-green-100 text-green-600"
		},
		{
			id: "tax_strategy",
			title: "Tax Strategy",
			description: "Legal tax optimization and planning strategies",
			icon: PieChart,
			color: "bg-orange-100 text-orange-600"
		},
		{
			id: "debt_payoff_plan",
			title: "Debt Payoff Plan",
			description: "Strategic debt elimination with timelines and savings",
			icon: Target,
			color: "bg-red-100 text-red-600"
		},
		{
			id: "retirement_projection",
			title: "Retirement Projection",
			description: "Retirement planning with multiple scenarios and goals",
			icon: Shield,
			color: "bg-indigo-100 text-indigo-600"
		}
	];

	const handleGenerate = () => {
		if (selectedType) {
			onGenerate(selectedType, customPrompt || null);
		}
	};

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
			onClick={(e) => e.target === e.currentTarget && onCancel()}
		>
			<motion.div
				initial={{ opacity: 0, scale: 0.9, y: 20 }}
				animate={{ opacity: 1, scale: 1, y: 0 }}
				exit={{ opacity: 0, scale: 0.9, y: 20 }}
				className="w-full max-w-4xl max-h-[90vh] overflow-y-auto"
			>
				<Card className="shadow-2xl border-0">
					<CardHeader className="flex flex-row items-center justify-between pb-4">
						<div className="flex items-center gap-3">
							<div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
								<Sparkles className="w-5 h-5 text-white" />
							</div>
							<CardTitle className="text-xl font-bold text-gray-900">
								Generate AI Artifact
							</CardTitle>
						</div>
						<Button
							variant="ghost"
							size="icon"
							onClick={onCancel}
							className="w-8 h-8"
							disabled={isGenerating}
						>
							<X className="w-4 h-4" />
						</Button>
					</CardHeader>

					<CardContent className="space-y-6">
						<div>
							<h3 className="text-lg font-semibold text-gray-900 mb-4">
								Choose Artifact Type
							</h3>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								{artifactTypes.map((type) => {
									const Icon = type.icon;
									return (
										<motion.button
											key={type.id}
											whileHover={{ scale: 1.02 }}
											whileTap={{ scale: 0.98 }}
											onClick={() => setSelectedType(type.id)}
											className={`${
												"p-4 rounded-xl border-2 transition-all duration-200 text-left"
											} ${
												selectedType === type.id
													? "border-blue-500 bg-blue-50"
													: "border-gray-200 hover:bg-gray-50"
											}`}
										>
											<div className="flex items-start gap-3">
												<div className={`w-12 h-12 rounded-lg flex items-center justify-center ${type.color}`}>
													<Icon className="w-6 h-6" />
												</div>
												<div>
													<h4 className="font-semibold text-gray-900 mb-1">
														{type.title}
													</h4>
													<p className="text-sm text-gray-600">
														{type.description}
													</p>
												</div>
											</div>
										</motion.button>
									);
								})}
							</div>
						</div>

						<div>
							<h3 className="text-lg font-semibold text-gray-900 mb-2">
								Custom Instructions (Optional)
							</h3>
							<p className="text-sm text-gray-600 mb-3">
								Add specific requirements or focus areas for your artifact.
							</p>
							<Textarea
								placeholder="e.g., Focus on aggressive growth strategies, include international investments, consider my upcoming career change..."
								value={customPrompt}
								onChange={(e) => setCustomPrompt(e.target.value)}
								className="h-24 resize-none"
								disabled={isGenerating}
							/>
						</div>

						{selectedType && (
							<div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
								<h4 className="font-semibold text-blue-900 mb-2">
									AI Will Generate:
								</h4>
								<ul className="text-sm text-blue-800 space-y-1">
									<li>• Personalized analysis based on your Phoenix Score</li>
									<li>• Specific actionable recommendations</li>
									<li>• Implementation timeline and milestones</li>
									<li>• Expected outcomes and success metrics</li>
									<li>• Professional PDF document for download</li>
								</ul>
							</div>
						)}

						<div className="flex gap-4 pt-6">
							<Button
								variant="outline"
								onClick={onCancel}
								className="flex-1 h-12"
								disabled={isGenerating}
							>
								Cancel
							</Button>
							<Button
								onClick={handleGenerate}
								disabled={!selectedType || isGenerating}
								className="flex-1 h-12 bg-blue-600 hover:bg-blue-700"
							>
								{isGenerating ? (
									<div className="flex items-center gap-2">
										<Sparkles className="w-4 h-4 animate-spin" />
										Generating...
									</div>
								) : (
									<div className="flex items-center gap-2">
										<Sparkles className="w-4 h-4" />
										Generate Artifact
									</div>
								)}
							</Button>
						</div>
					</CardContent>
				</Card>
			</motion.div>
		</motion.div>
	);
}
