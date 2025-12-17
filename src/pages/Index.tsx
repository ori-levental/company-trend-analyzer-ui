import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { ResearchTab } from '@/components/ResearchTab';
import { DashboardTab } from '@/components/DashboardTab';
import { ArchiveTab } from '@/components/ArchiveTab';
import { SettingsTab } from '@/components/SettingsTab';
import { Button } from '@/components/ui/button';
import signalCapLogo from '@/assets/signalcap-logo.jpg';

const Index = () => {
  const [activeTab, setActiveTab] = useState('research');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'research':
        return <ResearchTab />;
      case 'dashboard':
        return <DashboardTab />;
      case 'archive':
        return <ArchiveTab />;
      case 'settings':
        return <SettingsTab />;
      default:
        return <ResearchTab />;
    }
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'research':
        return 'מחקר אסטרטגי מעמיק';
      case 'dashboard':
        return 'לוח בקרה';
      case 'archive':
        return 'ארכיון מקומי';
      case 'settings':
        return 'הגדרות';
      default:
        return 'Crescendo';
    }
  };

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Hidden on mobile unless menu is open */}
      <div className={`
        fixed inset-y-0 right-0 z-50 transform transition-transform duration-300 lg:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
        <Sidebar 
          activeTab={activeTab} 
          onTabChange={(tab) => {
            setActiveTab(tab);
            setIsMobileMenuOpen(false);
          }}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
      </div>
      
      {/* Main Content */}
      <main className={`transition-all duration-300 lg:mr-64 ${isSidebarCollapsed ? 'lg:mr-20' : 'lg:mr-64'}`}>
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="px-4 lg:px-8 py-3 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon" 
                className="lg:hidden"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
              <h1 className="text-lg lg:text-xl font-bold text-foreground">{getPageTitle()}</h1>
            </div>
            
            {/* Logo on the left (visually) */}
            <img 
              src={signalCapLogo} 
              alt="SignalCap Logo" 
              className="h-10 lg:h-12 object-contain"
            />
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default Index;
