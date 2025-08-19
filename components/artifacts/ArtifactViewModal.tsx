import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
	X,
	Download,
	Star,
	Calendar,
	Sparkles,
	FileText,
	CheckCircle
} from "lucide-react";

interface GenericArtifact {
	id?: string;
	title?: string;
	artifact_type?: string;
	content?: any;
	generated_by?: string;
	generation_prompt?: string;
	tags?: string[];
	is_favorite?: boolean;
	download_count?: number;
	created_by?: string;
	created_date?: string;
}

interface ArtifactViewModalProps {
	artifact: GenericArtifact | null;
	isOpen: boolean;
	onClose: () => void;
	onDownload: () => void;
	onToggleFavorite: () => void;
}

export default function ArtifactViewModal({ artifact, isOpen, onClose, onDownload, onToggleFavorite }: ArtifactViewModalProps) {
	if (!isOpen || !artifact) return null;

	const getTypeColor = (type?: string) => {
		const colors: Record<string, string> = {
			financial_plan: "bg-blue-100 text-blue-600",
			investment_analysis: "bg-purple-100 text-purple-600",
			budget_report: "bg-green-100 text-green-600",
			tax_strategy: "bg-orange-100 text-orange-600",
			debt_payoff_plan: "bg-red-100 text-red-600",
			retirement_projection: "bg-indigo-100 text-indigo-600"
		};
		return type ? (colors[type] || "bg-gray-100 text-gray-600") : "bg-gray-100 text-gray-600";
	};

	const formatType = (type?: string) => {
		if (!type) return "";
		return type
			.split("_")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	return (
		<div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
			<motion.div
				initial={{ opacity: 0, scale: 0.95 }}
				animate={{ opacity: 1, scale: 1 }}
				exit={{ opacity: 0, scale: 0.95 }}
				className="w-full max-w-4xl max-h-[90vh] overflow-y-auto"
			>
				<Card className="shadow-xl border-0 bg-white">
					<CardHeader className="border-b border-gray-200 p-6">
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-4">
								<div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${getTypeColor(artifact.artifact_type)}`}>
									<FileText className="w-6 h-6" />
								</div>
								<div>
									<CardTitle className="text-xl font-bold text-gray-900">{artifact.title}</CardTitle>
									<div className="flex items-center gap-2 mt-2">
										<Badge className={`text-xs ${getTypeColor(artifact.artifact_type)}`}>{formatType(artifact.artifact_type)}</Badge>
										{artifact.generated_by === "mistral_ai" && (
											<Badge variant="outline" className="text-xs flex items-center gap-1">
												<Sparkles className="w-3 h-3" />
												AI Generated
											</Badge>
										)}
									</div>
								</div>
							</div>
							<div className="flex items-center gap-2">
								<Button
									variant="ghost"
									size="icon"
									onClick={onToggleFavorite}
									className={`${artifact.is_favorite ? "text-yellow-500" : "text-gray-400"}`}
								>
									<Star className={`w-5 h-5 ${artifact.is_favorite ? "fill-current" : ""}`} />
								</Button>
								<Button variant="outline" onClick={onDownload} className="flex items-center gap-2">
									<Download className="w-4 h-4" />
									Download
								</Button>
								<Button variant="ghost" size="icon" onClick={onClose}>
									<X className="w-5 h-5" />
								</Button>
							</div>
						</div>
					</CardHeader>

					<CardContent className="p-6 space-y-6">
						{/* Executive Summary */}
						{artifact.content?.executive_summary && (
							<div>
								<h3 className="text-lg font-semibold text-gray-900 mb-3">Executive Summary</h3>
								<div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
									<p className="text-blue-900 leading-relaxed">{artifact.content.executive_summary}</p>
								</div>
							</div>
						)}

						{/* Current Situation */}
						{artifact.content?.current_situation && (
							<div>
								<h3 className="text-lg font-semibold text-gray-900 mb-3">Current Situation Analysis</h3>
								<p className="text-gray-700 leading-relaxed">{artifact.content.current_situation}</p>
							</div>
						)}

						{/* Recommendations */}
						{artifact.content?.recommendations && artifact.content.recommendations.length > 0 && (
							<div>
								<h3 className="text-lg font-semibold text-gray-900 mb-3">Recommendations</h3>
								<div className="space-y-3">
									{artifact.content.recommendations.map((rec: any, index: number) => (
										<div key={index} className="border border-gray-200 rounded-xl p-4">
											<div className="flex items-start gap-3">
												<div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
													<span className="text-xs font-semibold text-green-600">{index + 1}</span>
												</div>
												<div className="flex-1">
													<h4 className="font-semibold text-gray-900 mb-1">{rec.title}</h4>
													<p className="text-gray-700 text-sm mb-2">{rec.description}</p>
													<div className="flex items-center gap-4 text-xs text-gray-500">
														<span>
															Priority: <span className="font-medium capitalize">{rec.priority}</span>
														</span>
														<span>
															Timeline: <span className="font-medium">{rec.timeline}</span>
														</span>
													</div>
												</div>
											</div>
										</div>
									))}
								</div>
							</div>
						)}

						{/* Implementation Timeline */}
						{artifact.content?.implementation_timeline && (
							<div>
								<h3 className="text-lg font-semibold text-gray-900 mb-3">Implementation Timeline</h3>
								<p className="text-gray-700 leading-relaxed">{artifact.content.implementation_timeline}</p>
							</div>
						)}

						{/* Expected Outcomes */}
						{artifact.content?.expected_outcomes && (
							<div>
								<h3 className="text-lg font-semibold text-gray-900 mb-3">Expected Outcomes</h3>
								<div className="bg-green-50 border border-green-200 rounded-xl p-4">
									<p className="text-green-900 leading-relaxed">{artifact.content.expected_outcomes}</p>
								</div>
							</div>
						)}

						{/* Key Metrics */}
						{artifact.content?.key_metrics && artifact.content.key_metrics.length > 0 && (
							<div>
								<h3 className="text-lg font-semibold text-gray-900 mb-3">Key Metrics to Track</h3>
								<div className="grid gap-2">
									{artifact.content.key_metrics.map((metric: string, index: number) => (
										<div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
											<CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
											<span className="text-gray-700">{metric}</span>
										</div>
									))}
								</div>
							</div>
						)}

						{/* Metadata */}
						<div className="flex items-center justify-between pt-4 border-t border-gray-200 text-sm text-gray-500">
							<div className="flex items-center gap-4">
								<div className="flex items-center gap-1">
									<Calendar className="w-4 h-4" />
									Created {new Date(artifact.created_date || "").toLocaleDateString()}
								</div>
								{(artifact.download_count || 0) > 0 && (
									<div className="flex items-center gap-1">
										<Download className="w-4 h-4" />
										{artifact.download_count} downloads
									</div>
								)}
							</div>
						</div>
					</CardContent>
				</Card>
			</motion.div>
		</div>
	);
}
