import { useState, useEffect } from 'react';
import { Building2, ExternalLink, BarChart3, PieChart, TrendingUp, Clock, Trash2 } from 'lucide-react'; // <--- הוספת Trash2
import { Button } from '@/components/ui/button';
import { MetricCard } from '@/components/MetricCard';
import {apiBaseUrl} from '@/config'
import { toast } from 'sonner';

interface CompanyData {
  _id: string;
  name: string;
  url: string;
  created_at: string;
  content: {
    founders?: string;
    business_model?: string;
    strategic_pivot?: string;
    market_perception?: string;
  };
}

export function DashboardTab() {
  const [data, setData] = useState<CompanyData[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<CompanyData | null>(null);

  const fetchData = async () => {
    try {
      const response = await fetch(`${apiBaseUrl}/companies`);
      if (response.ok) {
        const res = await response.json();
        setData(res.data || []);
      }
    } catch (err) {
      console.error(err);
      toast.error("סנכרון נתונים נכשל");
    }
  };

  useEffect(() => { void fetchData(); }, []);

  // --- פונקציית המחיקה החדשה ---
  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // מונע את פתיחת שורת הפירוט
    if (!confirm("האם אתה בטוח שברצונך למחוק את הניתוח? הפעולה תמחק את המידע מהענן ומהקבצים המקומיים.")) return;

    try {
      const response = await fetch(`${apiBaseUrl}/companies/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success("הרשומה נמחקה בהצלחה");
        // עדכון הטבלה המקומית ללא צורך בקריאת רשת נוספת
        setData(prev => prev.filter(item => item._id !== id));
        if (selectedCompany?._id === id) setSelectedCompany(null);
      } else {
        toast.error("שגיאה במחיקת הרשומה");
      }
    } catch (error) {
      console.error(error);
      toast.error("שגיאת תקשורת");
    }
  };

  return (
    <div className="space-y-8 text-right">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="סריקות במאגר" value={data.length} icon={<Building2 />} trend={{ value: 12, isPositive: true }} />
        <MetricCard title="ניתוחים" value={data.length} icon={<BarChart3 />} />
        <MetricCard title="דיוק" value="94%" icon={<PieChart />} />
        <MetricCard title="סטטוס ענן" value="Live" icon={<TrendingUp />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 report-box">
          <h3 className="text-lg font-semibold mb-4">היסטוריית סריקות (Snapshots)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-3 px-4">שם חברה</th>
                  <th className="py-3 px-4">זמן סריקה</th>
                  <th className="py-3 px-4 text-left">קישור</th>
                  <th className="py-3 px-4 text-left">מחיקה</th> {/* <--- עמודה חדשה */}
                </tr>
              </thead>
              <tbody>
                {data.map((company) => (
                  <tr
                    key={company._id}
                    onClick={() => setSelectedCompany(company)}
                    className={`border-b border-border/50 hover:bg-muted/30 cursor-pointer ${selectedCompany?._id === company._id ? 'bg-primary/5' : ''}`}
                  >
                    <td className="py-3 px-4 font-medium">{company.name}</td>
                    <td className="py-3 px-4 text-xs opacity-60 flex items-center gap-2 justify-end">
                      {new Date(company.created_at).toLocaleString('he-IL')}
                      <Clock className="w-3 h-3" />
                    </td>
                    <td className="py-3 px-4 text-left">
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); window.open(company.url, '_blank'); }}>
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </td>
                    {/* --- כפתור מחיקה --- */}
                    <td className="py-3 px-4 text-left">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={(e) => handleDelete(company._id, e)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="report-box">
          <h3 className="text-lg font-semibold mb-4">תוכן ה-Snapshot שנבחר</h3>
          {selectedCompany ? (
            <div className="space-y-4 animate-fade-in">
              <DetailRow label="מקור (URL)" value={selectedCompany.url} isMonospace />
              <DetailRow label="מייסדים" value={selectedCompany.content?.founders} />
              <DetailRow label="מודל עסקי" value={selectedCompany.content?.business_model} />
              <DetailRow label="פיבוט אסטרטגי" value={selectedCompany.content?.strategic_pivot} />
            </div>
          ) : <div className="text-center py-20 opacity-20"><Building2 className="mx-auto w-12 h-12" /></div>}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value, isMonospace }: { label: string; value?: string; isMonospace?: boolean }) {
  return (
    <div className="p-3 rounded-lg bg-muted/30">
      <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
      <p className={`text-sm text-foreground whitespace-pre-wrap ${isMonospace ? 'font-mono' : ''}`}>
        {value || "אין מידע"}
      </p>
    </div>
  );
}