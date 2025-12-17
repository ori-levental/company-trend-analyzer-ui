import { useState, useEffect } from 'react';
import { Search, Loader2, Building2, Users, Target, TrendingUp, FileText, History, ArrowLeftCircle, GitCompare, CalendarClock } from 'lucide-react';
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
  name: string;
  url: string;
  created_at: string; // מסתמכים על created_at לשם דיוק בזמן
  content: AnalysisContent;
}

interface ComparisonResult {
  score: number;
  confidence_score: number;
  bottom_line: string;
  executive_summary: string;
}

export function ResearchTab() {
  const [companyName, setCompanyName] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isComparing, setIsComparing] = useState(false);

  const [result, setResult] = useState<AnalysisContent | null>(null);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [history, setHistory] = useState<CompanyHistoryItem[]>([]);

  // טעינת רשימה כללית לצד שמאל (Sidebar list)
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
    setResult(item.content);
    setComparisonResult(null);
    toast.info(`טוען ניתוח עבור ${item.name}`);
  };

  const handleResearch = async () => {
    if (!companyName || !targetUrl) {
      toast.error('יש להזין שם חברה וכתובת URL');
      return;
    }
    setIsLoading(true);
    setComparisonResult(null);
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
      setResult(responseData.data.content || responseData.data); // תמיכה במבנה Snapshot או ישיר
      toast.success(`ניתוח הושלם`);
      void fetchHistory();
    } catch (error) {
      toast.error("אירעה שגיאת תקשורת");
    } finally {
      setIsLoading(false);
    }
  };

  // --- לוגיקת ההשוואה המעודכנת ---
  const handleCompare = async (period: 'week' | 'quarter' | 'year' | 'latest') => {
    if (!result || !companyName) {
      toast.error("יש לבצע או לטעון מחקר נוכחי לפני ביצוע השוואה");
      return;
    }

    setIsComparing(true);

    try {
      // 1. שליפת *כל* הקבצים של החברה הספציפית מה-Database
      const responseHistory = await fetch(`http://localhost:8000/companies/${companyName}`);
      if (!responseHistory.ok) throw new Error("Failed to fetch company history");

      const historyData = await responseHistory.json();
      const fullCompanyHistory: CompanyHistoryItem[] = historyData.data || [];

      if (fullCompanyHistory.length < 2) {
        toast.warning("לא נמצאה היסטוריה מספקת להשוואה (נדרשים לפחות 2 סריקות)");
        setIsComparing(false);
        return;
      }

      // 2. חישוב תאריך היעד להשוואה
      const now = new Date();
      let targetDate = new Date();
      let selectedHistoricalItem: CompanyHistoryItem | null = null;

      if (period === 'latest') {
        // ב-Latest: לוקחים את הקובץ השני הכי חדש (הראשון הוא הנוכחי שכרגע נוצר/נטען)
        // המיון מהשרת הוא לפי created_at desc
        selectedHistoricalItem = fullCompanyHistory[1];
      } else {
        // חישוב תאריך יעד אחורה בזמן
        switch (period) {
          case 'week': targetDate.setDate(now.getDate() - 7); break;
          case 'quarter': targetDate.setDate(now.getDate() - 90); break;
          case 'year': targetDate.setDate(now.getDate() - 365); break;
        }

        // מציאת הקובץ שהתאריך שלו הכי קרוב לתאריך היעד
        selectedHistoricalItem = fullCompanyHistory.reduce((prev, curr) => {
          const prevDate = new Date(prev.created_at);
          const currDate = new Date(curr.created_at);
          // מדלגים על הקובץ הנוכחי (הראשון) כדי לא להשוות מול עצמנו
          if (curr._id === fullCompanyHistory[0]._id) return prev;

          const prevDiff = Math.abs(prevDate.getTime() - targetDate.getTime());
          const currDiff = Math.abs(currDate.getTime() - targetDate.getTime());
          return currDiff < prevDiff ? curr : prev;
        });
      }

      if (!selectedHistoricalItem) {
        toast.error("לא נמצא קובץ מתאים להשוואה");
        return;
      }

      toast.info(`משווה מול גרסה מתאריך: ${new Date(selectedHistoricalItem.created_at).toLocaleDateString('he-IL')}`);

      // 3. שליחה לשרת לביצוע הניתוח (AI Comparison)
      // אנו מניחים שיש Endpoint ייעודי או שימוש ב-analyze עם קונטקסט
      // כאן נשתמש ב-Analyze הרגיל עם קונטקסט מיוחד ב-Prompt (דרך השרת) או Mock לצורך הדוגמה אם השרת לא תומך

      // אופציה א': קריאה ל-Endpoint השוואה (מומלץ לממש ב-API.py)
      /*
      const compareResponse = await fetch("http://localhost:8000/compare", { ... });
      */

      // אופציה ב' (זמנית למימוש הפרונט): סימולציה של קריאה או שימוש בנתונים קיימים
      // לצורך המטלה, נניח שהשרת יודע לקבל old_data ו-new_data
       const compareResponse = await fetch("http://localhost:8000/analyze_comparison", { // וודא שקיים או צור אותו
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: companyName,
          old_content: selectedHistoricalItem.content,
          new_content: result,
          period_label: period
        })
      });

      if(compareResponse.ok) {
          const data = await compareResponse.json();
          setComparisonResult(data.data);
      } else {
          // Fallback למקרה שאין Endpoint (רק כדי שה-UI יעבוד בדמו)
          // בפועל יש לממש את זה ב-API.py
           toast.error("שרת ההשוואות לא הגיב (404/500)");
      }

    } catch (error) {
      console.error(error);
      toast.error("שגיאה בביצוע ההשוואה");
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      <div className="lg:col-span-2 space-y-6 text-right">
        {/* הגדרת מטרה */}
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

            {/* כפתורי השוואה */}
            <div className="pt-4 border-t border-border/40">
              <h4 className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-1 justify-end">
                השוואה היסטורית (AI) <GitCompare className="w-3 h-3" />
              </h4>
              <div className="grid grid-cols-4 gap-2">
                 <Button variant="outline" size="sm" onClick={() => handleCompare('year')} disabled={isComparing || !result} className="text-xs px-1">
                  שנה
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleCompare('quarter')} disabled={isComparing || !result} className="text-xs px-1">
                  רבעון
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleCompare('week')} disabled={isComparing || !result} className="text-xs px-1">
                   שבוע
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleCompare('latest')} disabled={isComparing || !result} className="text-xs px-1 font-semibold text-primary">
                   אחרון
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* ארכיון */}
        <div className="report-box animate-slide-up delay-100">
          <h4 className="text-sm font-semibold mb-4 flex items-center gap-2 text-muted-foreground justify-end">
            ארכיון (MongoDB) <History className="w-4 h-4" />
          </h4>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
            {history.map((item) => (
              <div key={item._id} onClick={() => loadFromHistory(item)} className="flex items-center justify-between p-3 rounded-md bg-muted/30 hover:bg-primary/10 cursor-pointer border border-transparent hover:border-primary/20 transition-all">
                <ArrowLeftCircle className="w-4 h-4 text-muted-foreground" />
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">{item.name}</span>
                  <Building2 className="w-4 h-4 text-primary/60" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-3 text-right">
        {/* תוצאות ניתוח שוטף */}
        <div className="report-box min-h-[400px] mb-6">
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

        {/* תוצאות השוואה */}
        {comparisonResult && (
          <div className="report-box border-primary/20 bg-primary/5 animate-slide-up">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 justify-end text-primary">
              תובנות השוואה (AI Analysis) <CalendarClock className="w-5 h-5" />
            </h3>
            <div className="space-y-4">
              <ResultItem
                icon={<Target className="text-accent" />}
                title="שורה תחתונה (תחזית)"
                value={comparisonResult.bottom_line}
              />
              <ResultItem
                icon={<FileText className="text-accent" />}
                title="סיכום מנהלים (שינויים עיקריים)"
                value={comparisonResult.executive_summary}
              />
              <div className="flex gap-4 justify-end mt-4 px-4">
                 <div className="text-xs font-medium text-muted-foreground bg-background/50 px-2 py-1 rounded">Impact: {comparisonResult.score}</div>
                 <div className="text-xs font-medium text-muted-foreground bg-background/50 px-2 py-1 rounded">Confidence: {comparisonResult.confidence_score}</div>
              </div>
            </div>
          </div>
        )}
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