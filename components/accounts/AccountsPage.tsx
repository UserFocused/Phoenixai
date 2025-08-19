import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { User, UserData } from "../../entities/User";
import {
  Plus,
  CreditCard,
  Building2,
  TrendingUp,
  DollarSign,
  Eye,
  EyeOff,
  CheckCircle
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import TellerConnectButton from "./TellerConnectButton";
import AccountCard from "./AccountCard";
import TransactionsList from "./TransactionsList";

// Mock data interfaces until entities are created
interface ConnectedAccount {
  id: string;
  name: string;
  account_type: 'checking' | 'savings' | 'investment' | 'credit';
  institution_name: string;
  current_balance: number;
  last_sync_date: string;
  status: 'active' | 'error' | 'pending';
  created_by: string;
  created_date: string;
}

interface Transaction {
  id: string;
  account_id: string;
  amount: number;
  description: string;
  category: string;
  transaction_date: string;
  created_by: string;
  created_date: string;
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [syncingAccounts, setSyncingAccounts] = useState(new Set<string>());
  const [balancesVisible, setBalancesVisible] = useState(true);

  useEffect(() => {
    loadAccountData();
  }, []);

  const loadAccountData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);

      // Mock data for now - replace with actual entity calls when available
      const mockAccounts: ConnectedAccount[] = [
        {
          id: "1",
          name: "Chase Checking",
          account_type: "checking",
          institution_name: "Chase Bank",
          current_balance: 5420.50,
          last_sync_date: new Date().toISOString(),
          status: "active",
          created_by: userData.email,
          created_date: new Date().toISOString()
        },
        {
          id: "2",
          name: "Ally Savings",
          account_type: "savings",
          institution_name: "Ally Bank",
          current_balance: 12500.00,
          last_sync_date: new Date().toISOString(),
          status: "active",
          created_by: userData.email,
          created_date: new Date().toISOString()
        },
        {
          id: "3",
          name: "Vanguard 401k",
          account_type: "investment",
          institution_name: "Vanguard",
          current_balance: 45000.00,
          last_sync_date: new Date().toISOString(),
          status: "active",
          created_by: userData.email,
          created_date: new Date().toISOString()
        }
      ];

      const mockTransactions: Transaction[] = [
        {
          id: "1",
          account_id: "1",
          amount: -45.67,
          description: "Starbucks",
          category: "Food & Dining",
          transaction_date: new Date().toISOString(),
          created_by: userData.email,
          created_date: new Date().toISOString()
        },
        {
          id: "2",
          account_id: "1",
          amount: 2500.00,
          description: "Salary Deposit",
          category: "Income",
          transaction_date: new Date(Date.now() - 86400000).toISOString(),
          created_by: userData.email,
          created_date: new Date().toISOString()
        }
      ];

      setAccounts(mockAccounts);
      setTransactions(mockTransactions);
    } catch (error) {
      console.error("Error loading account data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTellerSuccess = async (enrollment: any) => {
    try {
      console.log("Teller success:", enrollment);
      // Here you would typically:
      // 1. Save the enrollment to your database
      // 2. Fetch accounts using the access token
      // 3. Fetch transactions and balances
      // 4. Update the UI with real data
      await new Promise(resolve => setTimeout(resolve, 2000));
      loadAccountData();
    } catch (error) {
      console.error("Error handling Teller success:", error);
    }
  };

  const handleSyncAccount = async (accountId: string) => {
    setSyncingAccounts(prev => new Set(prev.add(accountId)));

    try {
      await new Promise(resolve => setTimeout(resolve, 3000));
      loadAccountData();
    } catch (error) {
      console.error("Error syncing account:", error);
    } finally {
      setSyncingAccounts(prev => {
        const newSet = new Set(prev);
        newSet.delete(accountId);
        return newSet;
      });
    }
  };

  const getAccountsByType = (type: ConnectedAccount['account_type']) => {
    return accounts.filter(account => account.account_type === type);
  };

  const getTotalBalance = (accountType: ConnectedAccount['account_type'] | null = null) => {
    const filteredAccounts = accountType
      ? accounts.filter(acc => acc.account_type === accountType)
      : accounts;

    return filteredAccounts.reduce((total, account) => {
      return total + (account.current_balance || 0);
    }, 0);
  };

  const stats = {
    totalAccounts: accounts.length,
    totalBalance: getTotalBalance(),
    investmentBalance: getTotalBalance("investment"),
    savingsBalance: getTotalBalance("savings") + getTotalBalance("checking"),
    recentTransactions: transactions.length
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 min-h-screen bg-gray-50 animate-pulse">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="h-32 bg-gray-200 rounded-xl"></div>
            <div className="h-32 bg-gray-200 rounded-xl"></div>
            <div className="h-32 bg-gray-200 rounded-xl"></div>
            <div className="h-32 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Connected Accounts</h1>
            <p className="text-gray-600 mt-1">Manage your financial accounts and track spending</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setBalancesVisible(!balancesVisible)}
              className="flex items-center gap-2"
            >
              {balancesVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {balancesVisible ? "Hide" : "Show"} Balances
            </Button>
            <TellerConnectButton onSuccess={handleTellerSuccess}>
              <Plus className="w-5 h-5 mr-2" />
              Connect Account
            </TellerConnectButton>
          </div>
        </motion.div>

        {/* Stats Cards - Apple HIG Compliant */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Accounts</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalAccounts}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Balance</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {balancesVisible ? `$${stats.totalBalance.toLocaleString()}` : "••••••"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Investments</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {balancesVisible ? `$${stats.investmentBalance.toLocaleString()}` : "••••••"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Cash & Savings</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {balancesVisible ? `$${stats.savingsBalance.toLocaleString()}` : "••••••"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-2xl flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {accounts.length > 0 ? (
            <Tabs defaultValue="accounts" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2 bg-white border border-gray-200 shadow-sm">
                <TabsTrigger value="accounts" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                  Accounts ({accounts.length})
                </TabsTrigger>
                <TabsTrigger value="transactions" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                  Transactions ({transactions.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="accounts" className="space-y-6">
                {/* Investment Accounts */}
                {getAccountsByType("investment").length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Investment Accounts
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {getAccountsByType("investment").map((account) => (
                        <AccountCard
                          key={account.id}
                          account={account}
                          balanceVisible={balancesVisible}
                          isLoading={syncingAccounts.has(account.id)}
                          onSync={() => handleSyncAccount(account.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Banking Accounts */}
                {(getAccountsByType("checking").length > 0 || getAccountsByType("savings").length > 0) && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <Building2 className="w-5 h-5" />
                      Banking Accounts
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[...getAccountsByType("checking"), ...getAccountsByType("savings")].map((account) => (
                        <AccountCard
                          key={account.id}
                          account={account}
                          balanceVisible={balancesVisible}
                          isLoading={syncingAccounts.has(account.id)}
                          onSync={() => handleSyncAccount(account.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Credit Accounts */}
                {getAccountsByType("credit").length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <CreditCard className="w-5 h-5" />
                      Credit Accounts
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {getAccountsByType("credit").map((account) => (
                        <AccountCard
                          key={account.id}
                          account={account}
                          balanceVisible={balancesVisible}
                          isLoading={syncingAccounts.has(account.id)}
                          onSync={() => handleSyncAccount(account.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="transactions" className="space-y-4">
                <TransactionsList
                  transactions={transactions}
                  accounts={accounts}
                  balanceVisible={balancesVisible}
                />
              </TabsContent>
            </Tabs>
          ) : (
            /* Empty State */
            <Card className="shadow-lg border-0">
              <CardContent className="p-12 text-center">
                <Building2 className="w-24 h-24 text-gray-300 mx-auto mb-6" />
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">No accounts connected</h3>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  Connect your bank, investment, and credit accounts to get personalized insights
                  and track your financial progress automatically.
                </p>
                <TellerConnectButton onSuccess={handleTellerSuccess} size="lg">
                  <Plus className="w-5 h-5 mr-2" />
                  Connect Your First Account
                </TellerConnectButton>

                <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6 max-w-md mx-auto">
                  <CheckCircle className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                  <h4 className="font-semibold text-blue-900 mb-2">Secure & Private</h4>
                  <p className="text-sm text-blue-800">
                    We use bank-level encryption and never store your banking credentials.
                    Your data is protected and never shared without your consent.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  );
}
