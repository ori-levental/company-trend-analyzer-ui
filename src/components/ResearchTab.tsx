import { useState, useEffect } from 'react';
import { Search, Loader2, Building2, Users, Target, TrendingUp, FileText, History, ArrowLeftCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface AnalysisContent {
  founders: string;
  business_model: string;
  strategic_pivot: string;
  market_perception: string;
}

interface CompanyHistoryItem {
  _id: string;
  name: string; // הותאם למפתח 'name' ב-DB
  url: string;
  content: AnalysisContent; // הותאם למפתח 'content' ב-DB
}

export function ResearchTab() {
  const [companyName, setCompanyName] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisContent | null>(null);
  const [history, setHistory] = useState<CompanyHistoryItem[]>([]);

  const fetchHistory = async () => {
    try {
      const response = await fetch("http://localhost:8000/companies");
      if (response.ok) {
        const responseData = await response.json();
        setHistory(responseData.data || []);
      }
    } catch (error) {
      console.error("Failed to sync history:", error);
    }
  };

  useEffect(() => {
    void fetchHistory();
  }, []);

  const loadFromHistory = (item: CompanyHistoryItem) => {
    setCompanyName(item.name);
    setTargetUrl(item.url);
    setResult(item.content); // טעינת התוכן מתוך שדה content
    toast.info(`טוען ניתוח עבור ${item.name}`);
  };

  const handleResearch = async () => {
    if (!companyName || !targetUrl) {
      toast.error('יש להזין שם חברה וכתובת URL');
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company_name: companyName, url: targetUrl })
      });
      if (!response.ok) {
        toast.error('המחקר נכשל בשרת');
        return;
      }
      const responseData = await response.json();
      setResult(responseData.data); // ה-API מחזיר את התוצאה בתוך data
      toast.success(`ניתוח הושלם`);
      void fetchHistory();
    } catch (error) {
      toast.error("אירעה שגיאת תקשורת");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      <div className="lg:col-span-2 space-y-6 text-right">
        <div className="report-box animate-slide-up">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 justify-end">
            הגדרת מטרה <Target className="w-5 h-5 text-primary" />
          </h3>
          <div className="space-y-4">
            <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="שם חברה" className="text-right" />
            <Input value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} placeholder="URL" dir="ltr" />
            <Button onClick={() => { void handleResearch(); }} disabled={isLoading} variant="gradient" className="w-full">
              {isLoading ? <Loader2 className="animate-spin" /> : "התחל מחקר"}
            </Button>
          </div>
        </div>

        <div className="report-box animate-slide-up delay-100">
          <h4 className="text-sm font-semibold mb-4 flex items-center gap-2 text-muted-foreground justify-end">
            ארכיון (MongoDB) <History className="w-4 h-4" />
          </h4>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
            {history.map((item) => (
              <div key={item._id} onClick={() => loadFromHistory(item)} className="flex items-center justify-between p-3 rounded-md bg-muted/30 hover:bg-primary/10 cursor-pointer border border-transparent hover:border-primary/20 transition-all">
                <ArrowLeftCircle className="w-4 h-4 text-muted-foreground" />
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">{item.name}</span> {/* הצגת שם מה-DB */}
                  <Building2 className="w-4 h-4 text-primary/60" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-3 text-right">
        <div className="report-box min-h-[400px]">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 justify-end">
            תוצאות ניתוח <FileText className="w-5 h-5 text-primary" />
          </h3>
          {result ? (
            <div className="space-y-6 animate-fade-in">
              <ResultItem icon={<Users />} title="מייסדים" value={result.founders} />
              <ResultItem icon={<Building2 />} title="מודל עסקי" value={result.business_model} />
              <ResultItem icon={<Target />} title="פיבוט אסטרטגי" value={result.strategic_pivot} />
              <ResultItem icon={<TrendingUp />} title="תפיסת שוק" value={result.market_perception} />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 opacity-20"><Search className="w-16 h-16" /></div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultItem({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) {
  return (
    <div className="flex gap-4 p-4 rounded-lg bg-muted/30">
      <div className="flex-1">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-foreground font-medium mt-1 whitespace-pre-wrap">{value}</p>
      </div>
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">{icon}</div>
    </div>
  );
}