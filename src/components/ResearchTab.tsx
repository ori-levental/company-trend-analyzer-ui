import { useState } from 'react';
import { Search, Globe, Loader2, Building2, Users, Target, TrendingUp, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface AnalysisResult {
  founders: string;
  business_model: string;
  strategic_pivot: string;
  market_perception: string;
  raw_data?: object;
}

export function ResearchTab() {
  const [companyName, setCompanyName] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleResearch = async () => {
    if (!companyName || !targetUrl) {
      toast.error('יש להזין שם חברה וכתובת URL');
      return;
    }

    setIsLoading(true);
    
    // Simulate research process
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    // Mock result - in production this would call your backend
    setResult({
      founders: 'דני כהן, מיכל לוי',
      business_model: 'B2B SaaS - פלטפורמת ניתוח נתונים פיננסיים',
      strategic_pivot: 'מעבר משירותי ייעוץ לפלטפורמה עצמאית',
      market_perception: 'חיובי - צמיחה של 150% בשנה האחרונה',
    });
    
    setIsLoading(false);
    toast.success(`ניתוח עבור ${companyName} הושלם בהצלחה`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      {/* Input Section */}
      <div className="lg:col-span-2 space-y-6">
        <div className="report-box animate-slide-up">
          <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            הגדרת מטרה
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                שם החברה
              </label>
              <div className="relative">
                <Building2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="לדוגמה: GitHub"
                  className="pr-10"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                כתובת URL ראשית
              </label>
              <div className="relative">
                <Globe className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="https://company.com"
                  className="pr-10"
                  dir="ltr"
                />
              </div>
            </div>

            <Button
              onClick={handleResearch}
              disabled={isLoading || !companyName || !targetUrl}
              variant="gradient"
              size="lg"
              className="w-full mt-4"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  מנתח...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  התחל מחקר מעמיק
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="report-box animate-slide-up delay-100">
          <h4 className="text-sm font-semibold text-muted-foreground mb-4">סטטיסטיקות מהירות</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-2xl font-bold text-primary">24</p>
              <p className="text-xs text-muted-foreground">חברות נותחו</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-2xl font-bold text-accent">97%</p>
              <p className="text-xs text-muted-foreground">דיוק ניתוח</p>
            </div>
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="lg:col-span-3">
        <div className="report-box min-h-[400px] animate-slide-up delay-200">
          <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            תוצאות ניתוח
          </h3>

          {result ? (
            <div className="space-y-6 animate-fade-in">
              <ResultItem
                icon={<Users className="w-5 h-5" />}
                title="מייסדים"
                value={result.founders}
              />
              <ResultItem
                icon={<Building2 className="w-5 h-5" />}
                title="מודל עסקי"
                value={result.business_model}
              />
              <ResultItem
                icon={<Target className="w-5 h-5" />}
                title="פיבוט אסטרטגי"
                value={result.strategic_pivot}
              />
              <ResultItem
                icon={<TrendingUp className="w-5 h-5" />}
                title="תפיסת שוק"
                value={result.market_perception}
              />

              {/* Raw JSON Preview */}
              <div className="mt-6 pt-6 border-t border-border">
                <h4 className="text-sm font-semibold text-muted-foreground mb-3">נתונים גולמיים (JSON)</h4>
                <pre className="bg-muted/50 p-4 rounded-lg text-xs overflow-auto max-h-48 text-foreground/80" dir="ltr">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <Search className="w-16 h-16 mb-4 opacity-20" />
              <p>טרם בוצע מחקר</p>
              <p className="text-sm mt-1">הזן פרטי חברה בצד ימין להתחלה</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultItem({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) {
  return (
    <div className="flex gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-foreground font-medium mt-1">{value}</p>
      </div>
    </div>
  );
}
