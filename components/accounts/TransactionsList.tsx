import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { 
  Search,
  ArrowUpDown,
  TrendingDown,
  TrendingUp,
  Calendar
} from "lucide-react";
import { motion } from "framer-motion";

interface GenericAccount {
  id?: string;
  account_name?: string;
  name?: string;
  institution_name?: string;
  account_type?: string;
  current_balance?: number;
  last_sync_date?: string;
  status?: string;
  connection_status?: string;
}

interface GenericTransaction {
  id?: string;
  account_id?: string;
  amount?: number;
  description?: string;
  merchant_name?: string;
  category?: string;
  category_primary?: string;
  transaction_date?: string;
  pending?: boolean;
  created_by?: string;
  created_date?: string;
}

interface TransactionsListProps {
  transactions: GenericTransaction[];
  accounts: GenericAccount[];
  balanceVisible: boolean;
}

export default function TransactionsList({ 
  transactions, 
  accounts, 
  balanceVisible 
}: TransactionsListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [filterCategory, setFilterCategory] = useState("all");

  const getAccountName = (accountId: string) => {
    const account = accounts.find(acc => acc.id === accountId);
    return account ? (account.account_name || account.name || "Unknown Account") : "Unknown Account";
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "Food and Drink": "bg-orange-100 text-orange-800",
      "Shops": "bg-blue-100 text-blue-800", 
      "Recreation": "bg-green-100 text-green-800",
      "Transportation": "bg-purple-100 text-purple-800",
      "Healthcare": "bg-red-100 text-red-800",
      "Payment": "bg-gray-100 text-gray-800",
      "Transfer": "bg-indigo-100 text-indigo-800",
      "Food & Dining": "bg-orange-100 text-orange-800",
      "Shopping": "bg-blue-100 text-blue-800",
      "Entertainment": "bg-purple-100 text-purple-800",
      "Income": "bg-green-100 text-green-800",
      "Bills & Utilities": "bg-red-100 text-red-800",
    };
    return colors[category] || "bg-gray-100 text-gray-800";
  };

  const formatAmount = (amount: number) => {
    const isPositive = amount > 0;
    const formattedAmount = Math.abs(amount).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    
    return {
      amount: formattedAmount,
      isPositive,
      display: `${isPositive ? '+' : '-'}$${formattedAmount}`
    };
  };

  const filteredTransactions = transactions
    .filter(transaction => {
      const matchesSearch = (transaction.description || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (transaction.merchant_name || "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === "all" || 
                             (transaction.category_primary || transaction.category || "") === filterCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "date") {
        return new Date(b.transaction_date || "").getTime() - new Date(a.transaction_date || "").getTime();
      } else if (sortBy === "amount") {
        return Math.abs(b.amount || 0) - Math.abs(a.amount || 0);
      }
      return 0;
    });

  const categories = [...new Set(transactions.map(t => t.category_primary || t.category))].filter(Boolean);

  if (transactions.length === 0) {
    return (
      <Card className="shadow-lg border-0">
        <CardContent className="p-12 text-center">
          <Calendar className="w-24 h-24 text-gray-300 mx-auto mb-6" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No transactions found</h3>
          <p className="text-gray-600">
            Connect your accounts to see your transaction history and spending patterns.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-0">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-gray-900">Recent Transactions</CardTitle>
        
        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-2">
            <select 
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortBy(sortBy === "date" ? "amount" : "date")}
              className="flex items-center gap-2"
            >
              <ArrowUpDown className="w-4 h-4" />
              Sort by {sortBy === "date" ? "Date" : "Amount"}
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {filteredTransactions.map((transaction, index) => {
          const amountData = formatAmount(transaction.amount || 0);
          
          return (
            <motion.div
              key={transaction.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  amountData.isPositive ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  {amountData.isPositive ? 
                    <TrendingUp className="w-5 h-5 text-green-600" /> :
                    <TrendingDown className="w-5 h-5 text-red-600" />
                  }
                </div>
                
                <div>
                  <p className="font-medium text-gray-900">
                    {transaction.merchant_name || transaction.description}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-sm text-gray-500">
                      {getAccountName(transaction.account_id || "")}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(transaction.transaction_date || "").toLocaleDateString()}
                    </p>
                    {(transaction.category_primary || transaction.category) && (
                      <Badge className={`text-xs ${getCategoryColor(transaction.category_primary || transaction.category || "")}`}>
                        {transaction.category_primary || transaction.category}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <p className={`text-lg font-semibold ${
                  amountData.isPositive ? 'text-green-600' : 'text-red-600'
                }`}>
                  {balanceVisible ? amountData.display : "••••••"}
                </p>
                {transaction.pending && (
                  <Badge variant="outline" className="text-xs mt-1">
                    Pending
                  </Badge>
                )}
              </div>
            </motion.div>
          );
        })}
        
        {filteredTransactions.length === 0 && searchTerm && (
          <div className="text-center py-8">
            <p className="text-gray-500">No transactions match your search.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
