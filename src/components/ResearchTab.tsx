import { useState, useEffect } from 'react';
import { Search, Loader2, Building2, Target, History, CalendarClock, GitCompare, FileText, ArrowLeftCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { apiBaseUrl } from '@/config';

// Interface definitions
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
  created_at: string;
  content: AnalysisContent;
}

interface ComparisonResult {
  score: number;
  confidence_score: number;
  bottom_line: string;
  executive_summary: string;
}

export function ResearchTab() {
  // State management
  const [companyName, setCompanyName] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [selectedDate, setSelectedDate] = useState<string>('');

  const [isLoading, setIsLoading] = useState(false);             // Regular scan
  const [isComparing, setIsComparing] = useState(false);         // Quick comparison (history)
  const [isDeepComparing, setIsDeepComparing] = useState(false); // Deep comparison (parallel)

  const [result, setResult] = useState<AnalysisContent | null>(null);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [history, setHistory] = useState<CompanyHistoryItem[]>([]);

  // Fetching history
  const fetchHistory = async () => {
    try {
      const response = await fetch(`${apiBaseUrl}/companies`);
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

  // Loading from history without toast
  const loadFromHistory = (item: CompanyHistoryItem) => {
    setCompanyName(item.name);
    setTargetUrl(item.url);
    setResult(item.content);
    setComparisonResult(null);
  };

  // Normal scan (Live)
  const handleResearch = async () => {
    if (!companyName || !targetUrl) {
      toast.error('יש להזין שם חברה וכתובת URL');
      return;
    }
    setIsLoading(true);
    setComparisonResult(null);
    try {
      const response = await fetch(`${apiBaseUrl}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company_name: companyName, url: targetUrl })
      });
      if (!response.ok) throw new Error('Failed');

      const responseData = await response.json();
      setResult(responseData.data.content || responseData.data);
      toast.success(`סריקה רגילה הושלמה`);
      void fetchHistory();
    } catch (error) {
      toast.error("שגיאה בביצוע המחקר");
    } finally {
      setIsLoading(false);
    }
  };

  // Quick comparison + Restored per request
  const handleCompare = async (period: 'week' | 'quarter' | 'year' | 'latest') => {
    if (!result || !companyName) {
      toast.error("יש לטעון נתוני חברה לפני ביצוע השוואה");
      return;
    }

    setIsComparing(true);

    try {
      // תיקון: סינון ההיסטוריה מתוך המידע שכבר קיים בזיכרון במקום פנייה ל-API שלא קיים
      const fullCompanyHistory = history.filter(item => item.name === companyName);

      if (fullCompanyHistory.length < 2) {
        toast.warning("לא נמצאה היסטוריה מספקת להשוואה (נדרשות לפחות 2 סריקות)");
        setIsComparing(false);
        return;
      }

      const now = new Date();
      const targetDate = new Date();
      let selectedHistoricalItem: CompanyHistoryItem | null = null;

      if (period === 'latest') {
        // ניקח את הסריקה הקודמת (אינדקס 1, כי אינדקס 0 זה הסריקה הנוכחית/האחרונה ביותר)
        selectedHistoricalItem = fullCompanyHistory[1];
      } else {
        switch (period) {
          case 'week': targetDate.setDate(now.getDate() - 7); break;
          case 'quarter': targetDate.setDate(now.getDate() - 90); break;
          case 'year': targetDate.setDate(now.getDate() - 365); break;
        }

        selectedHistoricalItem = fullCompanyHistory.reduce((prev, curr) => {
          if (curr._id === fullCompanyHistory[0]._id) return prev; // נדלג על הסריקה הראשונה כי היא הנוכחית
          const prevDate = new Date(prev.created_at);
          const currDate = new Date(curr.created_at);
          const prevDiff = Math.abs(prevDate.getTime() - targetDate.getTime());
          const currDiff = Math.abs(currDate.getTime() - targetDate.getTime());
          return currDiff < prevDiff ? curr : prev;
        });
      }

      if (!selectedHistoricalItem || selectedHistoricalItem._id === fullCompanyHistory[0]._id) {
        toast.error("לא נמצא קובץ מתאים להשוואה בתאריך המבוקש");
        setIsComparing(false);
        return;
      }

      const compareResponse = await fetch(`${apiBaseUrl}/compare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          old_text: JSON.stringify(selectedHistoricalItem.content),
          new_text: JSON.stringify(result),
          context: `Comparison vs ${period} (${new Date(selectedHistoricalItem.created_at).toLocaleDateString()})`
        })
      });

      if (compareResponse.ok) {
          const res = await compareResponse.json();
          setComparisonResult(res.data);
          toast.success("השוואה מהירה הושלמה");
      } else {
          toast.error("שגיאה ביצירת ההשוואה מול שרת ה-AI");
      }
    } catch (error) {
      console.error(error);
      toast.error("שגיאה בתקשורת");
    } finally {
      setIsComparing(false);
    }
  };

  // Double & parallel scan
  const handleLiveComparison = async () => {
    if (!selectedDate || !companyName || !targetUrl) {
      toast.error("יש להזין שם חברה, URL ותאריך להשוואה");
      return;
    }

    setIsDeepComparing(true);
    setComparisonResult(null);

    try {
      toast.info("מפעיל סריקה כפולה (Live + Archive)...");
      const response = await fetch(`${apiBaseUrl}/analyze-compare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: companyName,
          url: targetUrl,
          target_date: selectedDate
        })
      });

      if (!response.ok) throw new Error("Comparison failed");
      const data = await response.json();

      setResult(data.live_data);
      setComparisonResult(data.comparison);

      toast.success("סריקה והשוואה הושלמו!");
      void fetchHistory();

    } catch (error) {
      console.error(error);
      toast.error("שגיאה בתהליך הסריקה הכפולה");
    } finally {
      setIsDeepComparing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 h-full">

      {/* Right side: settings, tools and history */}
      <div className="lg:col-span-2 space-y-6 text-right flex flex-col h-full">

        {/* Target settings box */}
        <div className="report-box animate-slide-up">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 justify-end">
            הגדרת יעד <Target className="w-5 h-5 text-primary" />
          </h3>
          <div className="space-y-4">
            <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="שם חברה" className="text-right" />
            <Input value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} placeholder="URL" dir="ltr" />

            <Button onClick={() => { void handleResearch(); }} disabled={isLoading || isDeepComparing} variant="outline" className="w-full">
              {isLoading ? <Loader2 className="animate-spin w-4 h-4" /> : "סריקה מהירה (בודדת)"}
            </Button>

            {/* Restored: quick comparison buttons */}
            <div className="pt-4 border-t border-border/40">
              <h4 className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-1 justify-end">
                השוואה מהירה (היסטוריה קיימת) <GitCompare className="w-3 h-3" />
              </h4>
              <div className="grid grid-cols-4 gap-2">
                 <Button variant="ghost" size="sm" onClick={() => handleCompare('year')} disabled={isComparing || !result} className="text-xs px-1 border border-border/50">
                  שנה
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleCompare('quarter')} disabled={isComparing || !result} className="text-xs px-1 border border-border/50">
                  רבעון
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleCompare('week')} disabled={isComparing || !result} className="text-xs px-1 border border-border/50">
                   שבוע
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleCompare('latest')} disabled={isComparing || !result} className="text-xs px-1 font-semibold text-primary border border-primary/20 bg-primary/5">
                   אחרון
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Time machine (parallel scan) */}
        <div className="report-box animate-slide-up delay-75 bg-primary/5 border-primary/20">
          <h4 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2 justify-end">
             מכונת זמן (סריקה מקבילית) <CalendarClock className="w-4 h-4" />
          </h4>

          <div className="flex gap-2 items-center">
             <Button
                onClick={handleLiveComparison}
                disabled={isDeepComparing || !selectedDate}
                variant="gradient"
                size="icon"
                className="shrink-0 w-12 h-10 shadow-md"
              >
                {isDeepComparing ? <Loader2 className="w-5 h-5 animate-spin" /> : <GitCompare className="w-5 h-5" />}
             </Button>

             <div className="relative w-full">
               <Input
                 type="date"
                 value={selectedDate}
                 onChange={(e) => setSelectedDate(e.target.value)}
                 className="text-right w-full cursor-pointer"
               />
             </div>
          </div>
        </div>

        {/* History list */}
        <div className="report-box animate-slide-up delay-100 flex-1 overflow-hidden flex flex-col min-h-[200px]">
          <h4 className="text-sm font-semibold mb-4 flex items-center gap-2 text-muted-foreground justify-end">
            היסטוריית סריקות <History className="w-4 h-4" />
          </h4>
          <div className="space-y-2 overflow-y-auto pr-2 custom-scrollbar flex-1">
            {history.map((item) => {
              // Check if matches currently displayed content
              const isActive = item.name === companyName && item.url === targetUrl && result && JSON.stringify(result) === JSON.stringify(item.content);

              return (
                <div
                  key={item._id}
                  onClick={() => loadFromHistory(item)}
                  className={`
                    flex items-center justify-between p-3 rounded-md cursor-pointer transition-all border
                    ${isActive
                      ? "bg-primary/20 border-primary shadow-sm ring-1 ring-primary/10"
                      : "bg-muted/30 border-transparent hover:bg-primary/10 hover:border-primary/20"
                    }
                  `}
                >
                  <div className={`text-xs ${isActive ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                    {new Date(item.created_at).toLocaleDateString('he-IL')}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm ${isActive ? "font-bold text-primary" : "font-medium"}`}>{item.name}</span>
                    <Building2 className={`w-4 h-4 ${isActive ? "text-primary" : "text-primary/60"}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Left side: results */}
      <div className="lg:col-span-3 text-right">

        {comparisonResult ? (
          <div className="report-box border-primary/20 bg-gradient-to-br from-background to-primary/5 animate-slide-up h-full">
            <h3 className="text-2xl font-bold mb-8 flex items-center gap-3 justify-end text-primary border-b pb-4 border-primary/10">
              ניתוח אסטרטגי והשוואתי <GitCompare className="w-7 h-7" />
            </h3>

            <div className="space-y-8">
              {/* Bottom line */}
              <div className="bg-background/60 p-6 rounded-xl border border-primary/10 shadow-sm">
                 <h4 className="text-lg font-bold text-accent mb-3 flex items-center gap-2 justify-end">
                    שורה תחתונה (Bottom Line) <Target className="w-5 h-5" />
                 </h4>
                 <p className="text-lg leading-relaxed text-foreground whitespace-pre-wrap">
                    {comparisonResult.bottom_line}
                 </p>
              </div>

              {/* Executive summary */}
              <div className="bg-background/60 p-6 rounded-xl border border-primary/10 shadow-sm">
                 <h4 className="text-lg font-bold text-primary mb-3 flex items-center gap-2 justify-end">
                    שינויים מהותיים ומגמות <FileText className="w-5 h-5" />
                 </h4>
                 <p className="text-base leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {comparisonResult.executive_summary}
                 </p>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 gap-6 mt-4">
                 <div className="bg-background p-6 rounded-xl text-center border border-border/50 shadow-sm">
                    <span className="block text-sm font-medium text-muted-foreground mb-2">רמת ביטחון בניתוח</span>
                    <span className="text-3xl font-bold text-primary">{comparisonResult.confidence_score}%</span>
                 </div>
                 <div className="bg-background p-6 rounded-xl text-center border border-border/50 shadow-sm">
                    <span className="block text-sm font-medium text-muted-foreground mb-2">ציון השפעה אסטרטגי</span>
                    <span className="text-3xl font-bold text-accent">{comparisonResult.score}/100</span>
                 </div>
              </div>
            </div>
          </div>
        ) : result ? (
          /* --- תוספת חדשה: תצוגת סריקה בודדת במרכז השליטה --- */
          <div className="report-box border-primary/20 bg-gradient-to-br from-background to-primary/5 animate-slide-up h-full">
            <h3 className="text-2xl font-bold mb-8 flex items-center gap-3 justify-end text-primary border-b pb-4 border-primary/10">
              תוצאות סריקה <FileText className="w-7 h-7" />
            </h3>

            <div className="space-y-6">
              <div className="bg-background/60 p-6 rounded-xl border border-primary/10 shadow-sm">
                 <h4 className="text-lg font-bold text-accent mb-3 flex items-center gap-2 justify-end">
                    מודל עסקי
                 </h4>
                 <p className="text-base leading-relaxed text-foreground whitespace-pre-wrap">
                    {result.business_model || "אין מידע"}
                 </p>
              </div>

              <div className="bg-background/60 p-6 rounded-xl border border-primary/10 shadow-sm">
                 <h4 className="text-lg font-bold text-primary mb-3 flex items-center gap-2 justify-end">
                    תפיסת שוק
                 </h4>
                 <p className="text-base leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {result.market_perception || "אין מידע"}
                 </p>
              </div>
            </div>
          </div>
        ) : (
          /* --- מסך ההמתנה המקורי --- */
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground/40 border-2 border-dashed border-muted rounded-xl p-12 bg-muted/5">
            {isDeepComparing ? (
                <div className="text-center space-y-4">
                    <Loader2 className="w-20 h-20 animate-spin text-primary mx-auto opacity-80" />
                    <p className="text-xl font-medium text-primary">מבצע מחקר עומק כפול...</p>
                    <p className="text-sm">סורק את האתר החי + שולף מידע מהארכיון</p>
                </div>
            ) : (
                <div className="text-center space-y-4">
                    <Search className="w-24 h-24 mb-4 mx-auto" />
                    <p className="text-2xl font-medium">מרכז השליטה</p>
                    <p className="text-base max-w-md mx-auto">
                        בחר סוג מחקר:<br/>
                        <b>1. השוואה מהירה</b> (מהיסטוריה)<br/>
                        <b>2. מכונת זמן</b> (סריקה מקבילית)
                    </p>
                </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}