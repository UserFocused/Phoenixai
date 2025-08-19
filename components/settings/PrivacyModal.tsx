import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Switch } from "../ui/switch";
import { Label } from "../ui/label";
import { useState } from "react";
import {
	X,
	Shield,
	Eye,
	Database,
	Share2,
	Lock,
} from "lucide-react";

interface PrivacySettings {
	data_sharing: boolean;
	analytics_tracking: boolean;
	marketing_communications: boolean;
	third_party_integrations: boolean;
	data_export_enabled: boolean;
	account_deletion_enabled: boolean;
}

interface PrivacyModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSave: (settings: PrivacySettings) => void;
	initialSettings?: Partial<PrivacySettings>;
}

export default function PrivacyModal({ isOpen, onClose, onSave, initialSettings }: PrivacyModalProps) {
	const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
		data_sharing: false,
		analytics_tracking: true,
		marketing_communications: false,
		third_party_integrations: true,
		data_export_enabled: true,
		account_deletion_enabled: true,
		...initialSettings,
	});

	const handleSave = () => {
		onSave(privacySettings);
		onClose();
	};

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
			<motion.div
				initial={{ opacity: 0, scale: 0.95 }}
				animate={{ opacity: 1, scale: 1 }}
				exit={{ opacity: 0, scale: 0.95 }}
				className="w-full max-w-2xl max-h-[90vh] overflow-y-auto"
			>
				<Card className="shadow-xl border-0">
					<CardHeader className="border-b border-gray-200">
						<div className="flex items-center justify-between">
							<CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
								<Shield className="w-5 h-5" />
								Privacy Settings
							</CardTitle>
							<Button variant="ghost" size="icon" onClick={onClose}>
								<X className="w-5 h-5" />
							</Button>
						</div>
					</CardHeader>

					<CardContent className="p-6 space-y-6">
						<div className="space-y-6">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-3">
									<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
										<Share2 className="w-5 h-5 text-blue-600" />
									</div>
									<div>
										<Label className="text-sm font-medium">Data Sharing</Label>
										<p className="text-xs text-gray-500 mt-1">Share anonymized data for research</p>
									</div>
								</div>
								<Switch
									checked={privacySettings.data_sharing}
									onCheckedChange={(checked) =>
										setPrivacySettings((prev) => ({
											...prev,
											data_sharing: checked,
										}))
									}
								/>
							</div>

							<div className="flex items-center justify-between">
								<div className="flex items-center gap-3">
									<div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
										<Eye className="w-5 h-5 text-green-600" />
									</div>
									<div>
										<Label className="text-sm font-medium">Analytics Tracking</Label>
										<p className="text-xs text-gray-500 mt-1">Help us improve the app experience</p>
									</div>
								</div>
								<Switch
									checked={privacySettings.analytics_tracking}
									onCheckedChange={(checked) =>
										setPrivacySettings((prev) => ({
											...prev,
											analytics_tracking: checked,
										}))
									}
								/>
							</div>

							<div className="flex items-center justify-between">
								<div className="flex items-center gap-3">
									<div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
										<Database className="w-5 h-5 text-purple-600" />
									</div>
									<div>
										<Label className="text-sm font-medium">Marketing Communications</Label>
										<p className="text-xs text-gray-500 mt-1">Receive product updates and tips</p>
									</div>
								</div>
								<Switch
									checked={privacySettings.marketing_communications}
									onCheckedChange={(checked) =>
										setPrivacySettings((prev) => ({
											...prev,
											marketing_communications: checked,
										}))
									}
								/>
							</div>

							<div className="flex items-center justify-between">
								<div className="flex items-center gap-3">
									<div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
										<Lock className="w-5 h-5 text-orange-600" />
									</div>
									<div>
										<Label className="text-sm font-medium">Third-party Integrations</Label>
										<p className="text-xs text-gray-500 mt-1">Allow connections to external services</p>
									</div>
								</div>
								<Switch
									checked={privacySettings.third_party_integrations}
									onCheckedChange={(checked) =>
										setPrivacySettings((prev) => ({
											...prev,
											third_party_integrations: checked,
										}))
									}
								/>
							</div>
						</div>

						<div className="border-t border-gray-200 pt-6">
							<h4 className="font-semibold text-gray-900 mb-4">Data Rights</h4>
							<div className="space-y-3 text-sm text-gray-600">
								<p>• You have the right to access your personal data</p>
								<p>• You can request correction of inaccurate data</p>
								<p>• You can request deletion of your data</p>
								<p>• You can export your data at any time</p>
							</div>
						</div>

						<div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
							<Button variant="outline" onClick={onClose}>
								Cancel
							</Button>
							<Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
								Save Privacy Settings
							</Button>
						</div>
					</CardContent>
				</Card>
			</motion.div>
		</div>
	);
}


