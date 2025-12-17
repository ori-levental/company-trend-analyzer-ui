import { useState } from 'react';
import { RefreshCw, Building2, Calendar, ExternalLink, BarChart3, PieChart, TrendingUp, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MetricCard } from '@/components/MetricCard';
import { toast } from 'sonner';

interface CompanyData {
  id: string;
  name: string;
  url: string;
  updated_at: string;
  content: {
    founders: string;
    business_model: string;
    strategic_pivot: string;
    market_perception: string;
  };
}

const mockData: CompanyData[] = [
  {
    id: '1',
    name: 'TechVentures',
    url: 'https://techventures.io',
    updated_at: '2024-01-15T10:30:00Z',
    content: {
      founders: 'אורי דוידוב, נועה שמיר',
      business_model: 'B2B - פלטפורמת AI לניתוח שוק',
      strategic_pivot: 'הרחבה לשוק הבינלאומי',
      market_perception: 'צמיחה מהירה - 200% YoY',
    },
  },
  {
    id: '2',
    name: 'FinanceHub',
    url: 'https://financehub.com',
    updated_at: '2024-01-14T14:20:00Z',
    content: {
      founders: 'יונתן לוי',
      business_model: 'B2C - אפליקציית ניהול פיננסי',
      strategic_pivot: 'מעבר למודל מנוי',
      market_perception: 'יציב - 50% שימור משתמשים',
    },
  },
  {
    id: '3',
    name: 'DataStream',
    url: 'https://datastream.ai',
    updated_at: '2024-01-13T09:15:00Z',
    content: {
      founders: 'מיכאל רוזן, שרה כהן',
      business_model: 'Enterprise - BI Solutions',
      strategic_pivot: 'אינטגרציה עם ספקי ענן',
      market_perception: 'מוביל בתחום - NPS 72',
    },
  },
];

export function DashboardTab() {
  const [data, setData] = useState<CompanyData[]>(mockData);
  const [selectedCompany, setSelectedCompany] = useState<CompanyData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsRefreshing(false);
    toast.success('הנתונים עודכנו בהצלחה');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">לוח בקרה</h2>
          <p className="text-muted-foreground mt-1">סקירת נתוני מודיעין מהענן</p>
        </div>
        <Button
          onClick={handleRefresh}
          variant="outline"
          disabled={isRefreshing}
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          רענן נתונים
        </Button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="חברות במאגר"
          value={data.length}
          icon={<Building2 className="w-6 h-6" />}
          trend={{ value: 12, isPositive: true }}
          className="animate-slide-up"
        />
        <MetricCard
          title="ניתוחים החודש"
          value="47"
          icon={<BarChart3 className="w-6 h-6" />}
          trend={{ value: 23, isPositive: true }}
          className="animate-slide-up delay-100"
        />
        <MetricCard
          title="דיוק ממוצע"
          value="94%"
          icon={<PieChart className="w-6 h-6" />}
          className="animate-slide-up delay-200"
        />
        <MetricCard
          title="משתמשים פעילים"
          value="12"
          icon={<Users className="w-6 h-6" />}
          trend={{ value: 8, isPositive: true }}
          className="animate-slide-up delay-300"
        />
      </div>

      {/* Data Table & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Companies List */}
        <div className="lg:col-span-2 report-box animate-slide-up delay-400">
          <h3 className="text-lg font-semibold text-foreground mb-4">חברות במאגר</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">שם</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">URL</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">עדכון אחרון</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">פעולות</th>
                </tr>
              </thead>
              <tbody>
                {data.map((company) => (
                  <tr
                    key={company.id}
                    className={`border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer ${
                      selectedCompany?.id === company.id ? 'bg-primary/5' : ''
                    }`}
                    onClick={() => setSelectedCompany(company)}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <span className="font-medium text-foreground">{company.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground text-sm" dir="ltr">
                      {company.url}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground text-sm">
                      {new Date(company.updated_at).toLocaleDateString('he-IL')}
                    </td>
                    <td className="py-3 px-4">
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Company Details */}
        <div className="report-box animate-slide-up delay-500">
          <h3 className="text-lg font-semibold text-foreground mb-4">פרטי חברה</h3>
          {selectedCompany ? (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center gap-3 pb-4 border-b border-border">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">{selectedCompany.name}</h4>
                  <p className="text-sm text-muted-foreground" dir="ltr">{selectedCompany.url}</p>
                </div>
              </div>

              <div className="space-y-3">
                <DetailRow label="מייסדים" value={selectedCompany.content.founders} />
                <DetailRow label="מודל עסקי" value={selectedCompany.content.business_model} />
                <DetailRow label="פיבוט" value={selectedCompany.content.strategic_pivot} />
                <DetailRow label="תפיסת שוק" value={selectedCompany.content.market_perception} />
              </div>

              <div className="pt-4 border-t border-border">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>עודכן: {new Date(selectedCompany.updated_at).toLocaleString('he-IL')}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
              <Building2 className="w-12 h-12 mb-3 opacity-20" />
              <p className="text-sm">בחר חברה מהרשימה</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 rounded-lg bg-muted/30">
      <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
      <p className="text-sm text-foreground">{value}</p>
    </div>
  );
}
