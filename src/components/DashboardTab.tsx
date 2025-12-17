import { useState, useEffect } from 'react';
import { RefreshCw, Building2, ExternalLink, BarChart3, PieChart, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MetricCard } from '@/components/MetricCard';
import { toast } from 'sonner';

interface CompanyData {
  updated_at: string;
  name: string;
  url: string;
  content: {
    founders?: string;
    business_model?: string;
    strategic_pivot?: string;
    market_perception?: string;
  };
}

interface company {
  sd: string
}

export function DashboardTab() {
  const [data, setData] = useState<CompanyData[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<CompanyData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchData = async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch("http://localhost:8000/companies");
      if (response.ok) {
        const res = await response.json();
        console.log(res.data)
        setData(res.data || []);
      }
    } catch (err) {
      toast.error("סנכרון נתונים נכשל");
    } finally {
      setIsRefreshing(false);
    }
  };

  const fetchCompanyData = async (companyId:string) => {
    setIsRefreshing(true);
    try {
      const response = await fetch(`http://localhost:8000/companies/${companyId}`);
      if (response.ok) {
        const res = await response.json();
        console.log(res.data)
        setSelectedCompany(res.data);
      }
    } catch (err) {
      toast.error("סנכרון נתונים נכשל");
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => { void fetchData(); }, []);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="חברות במאגר" value={data.length} icon={<Building2 />} trend={{ value: 12, isPositive: true }} />
        <MetricCard title="ניתוחים" value={data.length} icon={<BarChart3 />} />
        <MetricCard title="דיוק" value="94%" icon={<PieChart />} />
        <MetricCard title="סטטוס ענן" value="Live" icon={<TrendingUp />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 report-box">
          <h3 className="text-lg font-semibold mb-4 text-right">חברות במאגר (MongoDB)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-3 px-4 font-semibold text-muted-foreground">שם</th>
                  <th className="py-3 px-4 font-semibold text-muted-foreground">URL</th>
                </tr>
              </thead>
              <tbody>
                {data.map((company,index) => (
                  <tr key={index} onClick={async () =>{
                    setSelectedCompany(company)
                    await fetchCompanyData(company.name)
                  }} className="border-b border-border/50 hover:bg-muted/30 cursor-pointer">
                    <td className="py-3 px-4 font-medium">{company.name}</td>
                    <td className="py-3 px-4 text-sm opacity-60" dir="ltr">{company.url}</td>
                    <td className="py-3 px-4 text-left">
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); window.open(company.url, '_blank'); }}>
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="report-box">
          <h3 className="text-lg font-semibold mb-4">פרטי ניתוח אסטרטגי</h3>
          {selectedCompany ? (
            <div className="space-y-4 animate-fade-in">
              <DetailRow label="מייסדים" value={selectedCompany.content?.founders} />
              <DetailRow label="מודל עסקי" value={selectedCompany.content?.business_model} />
              <DetailRow label="פיבוט" value={selectedCompany.content?.strategic_pivot} />
              <DetailRow label="תפיסת שוק" value={selectedCompany.content?.market_perception} />
            </div>
          ) : <div className="text-center py-20 opacity-20"><Building2 className="mx-auto w-12 h-12" /></div>}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 rounded-lg bg-muted/30">
      <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
      <p className="text-sm text-foreground whitespace-pre-wrap">{value || "אין מידע"}</p>
    </div>
  );
}