import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "../utils";
import { 
  LayoutDashboard, 
  Target, 
  TrendingUp, 
  User,
  Settings,
  Sparkles,
  Menu,
  X,
  CreditCard,
  FileText
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useState, ReactNode } from "react";

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: LayoutDashboard,
  },
  {
    title: "Accounts",
    url: createPageUrl("Accounts"),
    icon: CreditCard,
  },
  {
    title: "Goals",
    url: createPageUrl("Goals"),
    icon: Target,
  },
  {
    title: "Phoenix Score",
    url: createPageUrl("PhoenixScore"),
    icon: Sparkles,
  },
  {
    title: "Insights",
    url: createPageUrl("Insights"),
    icon: TrendingUp,
  },
  {
    title: "Artifacts",
    url: createPageUrl("Artifacts"),
    icon: FileText,
  },
];

interface LayoutProps {
  children: ReactNode;
  currentPageName?: string;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSettingsClick = () => {
    window.location.href = createPageUrl("Settings");
  };

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif' }}>
      <SidebarProvider>
        <div className="flex w-full">
          {/* Desktop Sidebar */}
          <Sidebar className="hidden md:flex border-r border-gray-200 bg-white">
            <SidebarHeader className="border-b border-gray-200 p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Phoenix</h2>
                  <p className="text-xs text-gray-500 font-medium">Wealth Builder</p>
                </div>
              </div>
            </SidebarHeader>
            
            <SidebarContent className="p-4">
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {navigationItems.map((item) => (
                      <SidebarMenuItem key={item.title} className="mb-1">
                        <SidebarMenuButton 
                          asChild 
                          className={`h-12 rounded-xl hover:bg-blue-50 hover:text-blue-700 transition-all duration-200 ${
                            location.pathname === item.url ? 'bg-blue-50 text-blue-700 shadow-sm' : 'text-gray-600'
                          }`}
                        >
                          <Link to={item.url} className="flex items-center gap-3 px-4">
                            <item.icon className="w-5 h-5" strokeWidth={2} />
                            <span className="font-medium text-sm">{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-gray-200 p-4">
              <div className="flex items-center gap-3 px-2">
                <div className="w-8 h-8 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm truncate">User</p>
                  <p className="text-xs text-gray-500 truncate">Phoenix Member</p>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="w-8 h-8"
                  onClick={handleSettingsClick}
                >
                  <Settings className="w-4 h-4 text-gray-500" />
                </Button>
              </div>
            </SidebarFooter>
          </Sidebar>

          {/* Mobile Navigation */}
          <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-lg font-semibold text-gray-900">Phoenix</h1>
              </div>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="w-10 h-10"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>

            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
              <div className="absolute top-full left-0 right-0 bg-white border-b border-gray-200 shadow-lg">
                <div className="py-4">
                  {navigationItems.map((item) => (
                    <Link 
                      key={item.title}
                      to={item.url}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-6 py-3 hover:bg-gray-50 transition-colors ${
                        location.pathname === item.url ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-500' : 'text-gray-700'
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  ))}
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleSettingsClick();
                    }}
                    className="flex items-center gap-3 px-6 py-3 hover:bg-gray-50 transition-colors text-gray-700 w-full text-left"
                  >
                    <Settings className="w-5 h-5" />
                    <span className="font-medium">Settings</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <main className="flex-1 flex flex-col md:ml-0">
            <div className="flex-1 overflow-auto pt-16 md:pt-0">
              {children}
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
}
