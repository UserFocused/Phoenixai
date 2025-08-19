
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { 
  RefreshCw, 
  Settings as SettingsIcon, 
  AlertCircle,
  CheckCircle,
  Building2,
  CreditCard,
  TrendingUp,
  Wallet
} from "lucide-react";

interface GenericAccount {
  id?: string;
  account_name?: string;
  name?: string;
  institution_name?: string;
  account_type?: string;
  current_balance?: number;
  available_balance?: number | null;
  last_synced?: string;
  last_sync_date?: string;
  connection_status?: string; // connected | disconnected | error | requires_update
  status?: string; // active | error | pending
}

interface AccountCardProps {
  account: GenericAccount;
  balanceVisible: boolean;
  isLoading: boolean;
  onSync: () => void;
  onSettings?: () => void;
}

export default function AccountCard({ 
  account, 
  balanceVisible, 
  isLoading, 
  onSync,
  onSettings 
}: AccountCardProps) {
  const type = (account.account_type || "checking") as string;
  const statusRaw = (account.connection_status || account.status || "connected") as string;

  const getAccountIcon = (t: string) => {
    const icons: Record<string, any> = {
      checking: Wallet,
      savings: Building2,
      investment: TrendingUp,
      credit: CreditCard,
      loan: CreditCard,
      mortgage: Building2,
    };
    return icons[t] || Building2;
  };

  const getAccountColor = (t: string) => {
    const colors: Record<string, string> = {
      checking: "bg-blue-100 text-blue-600",
      savings: "bg-green-100 text-green-600",
      investment: "bg-purple-100 text-purple-600",
      credit: "bg-red-100 text-red-600",
      loan: "bg-orange-100 text-orange-600",
      mortgage: "bg-gray-100 text-gray-600",
    };
    return colors[t] || "bg-gray-100 text-gray-600";
  };

  const normalizeStatus = (s: string) => {
    // map legacy statuses to connection_status style
    if (s === "active") return "connected";
    if (s === "pending") return "requires_update";
    if (s === "error") return "error";
    return s || "connected";
  };

  const getStatusColor = (s: string) => {
    const status = normalizeStatus(s);
    const colors: Record<string, string> = {
      connected: "bg-green-100 text-green-800",
      disconnected: "bg-red-100 text-red-800",
      error: "bg-red-100 text-red-800",
      requires_update: "bg-yellow-100 text-yellow-800",
    };
    return colors[status] || colors.connected;
  };

  const getStatusIcon = (s: string) => {
    const status = normalizeStatus(s);
    if (status === "connected") return <CheckCircle className="w-3 h-3" />;
    return <AlertCircle className="w-3 h-3" />;
  };

  const Icon = getAccountIcon(type);
  const title = account.account_name || account.name || "Account";
  const lastSynced = account.last_synced || account.last_sync_date;
  const currentBalance = account.current_balance || 0;
  const availableBalance = account.available_balance;
  const connectionStatus = statusRaw;

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Card className="bg-white border-0 shadow-sm hover:shadow-lg transition-all duration-300 h-full">
        <CardHeader className="p-6 pb-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3 flex-1">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${getAccountColor(type)}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-lg font-semibold text-gray-900 leading-tight">
                  {title}
                </CardTitle>
                <p className="text-sm text-gray-500 mt-1">{account.institution_name}</p>
              </div>
            </div>
            <Badge className={`text-xs px-2 py-1 flex items-center gap-1 ${getStatusColor(connectionStatus)}`}>
              {getStatusIcon(connectionStatus)}
              <span className="capitalize">{normalizeStatus(connectionStatus)}</span>
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="p-6 pt-0 space-y-4">
          {/* Balance Section */}
          <div>
            <p className="text-sm text-gray-500 mb-2">Current Balance</p>
            <p className="text-2xl font-bold text-gray-900 tracking-tight">
              {balanceVisible 
                ? `$${(currentBalance || 0).toLocaleString()}`
                : "••••••"
              }
            </p>
            {availableBalance !== undefined && 
             availableBalance !== null && 
             availableBalance !== currentBalance && (
              <p className="text-sm text-gray-500 mt-1">
                Available: {balanceVisible 
                  ? `$${availableBalance.toLocaleString()}`
                  : "••••••"
                }
              </p>
            )}
          </div>

          {/* Last Synced */}
          {lastSynced && (
            <div className="text-xs text-gray-500 py-2 border-t border-gray-100">
              Last synced: {new Date(lastSynced).toLocaleDateString()}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onSync}
              disabled={isLoading}
              className="flex-1 h-10 flex items-center justify-center gap-2 hover:bg-gray-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              {isLoading ? 'Syncing...' : 'Sync'}
            </Button>
            {onSettings && (
              <Button
                variant="outline"
                size="sm"
                onClick={onSettings}
                className="flex-1 h-10 flex items-center justify-center gap-2 hover:bg-gray-50"
              >
                <SettingsIcon className="w-4 h-4" />
                Settings
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
