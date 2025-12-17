import { useState, useEffect } from 'react';
import { FileJson, Download, Eye, FolderOpen, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

// הגדרת טיפוסים תואמת ללוגיקה שעובדת
interface CompanySnapshot {
  _id?: string;
  name: string; // המפתח הנכון ב-DB
  url: string;
  content: any; // המפתח הנכון ב-DB
}

export function ArchiveTab() {
  const [snapshots, setSnapshots] = useState<CompanySnapshot[]>([]);
  const [selectedSnapshot, setSelectedSnapshot] = useState<CompanySnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // שליפת רשימת הקבצים הכללית
  const fetchSnapshots = async () => {
    try {
      const response = await fetch("http://localhost:8000/companies");
      if (response.ok) {
        const data = await response.json();
        setSnapshots(data.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch snapshots:", error);
      toast.error("נכשל בטעינת הארכיון");
    }
  };

  // לוגיקת השליפה הספציפית (בדומה ל-fetchCompanyData ב-Dashboard)
  const fetchSingleSnapshot = async (companyName: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/companies/${companyName}`);
      if (response.ok) {
        const res = await response.json();
        setSelectedSnapshot(res.data);
      }
    } catch (err) {
      toast.error("טעינת נתוני קובץ נכשלה");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchSnapshots();
  }, []);

  return (
    <div className="space-y-8">
      <div className="text-right">
        <h2 className="text-2xl font-bold text-foreground">ארכיון ענן</h2>
        <p className="text-muted-foreground mt-1">ניהול קבצי JSON גולמיים מ-MongoDB</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="report-box">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-6 justify-end text-right">
            קבצים ב-Database <FolderOpen className="w-5 h-5 text-primary" />
          </h3>
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {snapshots.map((item, idx) => (
              <div
                key={idx}
                onClick={async () => {
                  setSelectedSnapshot(item); // עדכון ראשוני מהרשימה
                  await fetchSingleSnapshot(item.name); // שליפה מעמיקה
                }}
                className={`p-4 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                  selectedSnapshot?.name === item.name ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/30'
                }`}
              >
                <span className="text-[10px] text-muted-foreground opacity-50 font-mono">
                  {item._id?.slice(-6) || 'N/A'}
                </span>
                <div className="flex items-center gap-3">
                  <p className="font-medium text-foreground">{item.name}</p> {/* שימוש ב-name */}
                  <FileJson className="w-5 h-5 text-accent" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="report-box">
          <div className="flex items-center justify-between mb-6">
            <div className="flex gap-2">
              {selectedSnapshot && (
                <Button variant="outline" size="sm" onClick={() => {
                  const blob = new Blob([JSON.stringify(selectedSnapshot.content, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${selectedSnapshot.name}.json`;
                  a.click();
                }}>
                  <Download className="w-4 h-4 mr-2" />
                  הורד JSON
                </Button>
              )}
            </div>
            <h3 className="text-lg font-semibold flex items-center gap-2">
              תצוגת JSON גולמי <Eye className="w-5 h-5 text-primary" />
            </h3>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="mt-2 text-sm text-muted-foreground">טוען קובץ...</p>
            </div>
          ) : selectedSnapshot ? (
            <div className="animate-fade-in">
              <pre className="bg-sidebar text-sidebar-foreground p-4 rounded-lg text-xs overflow-auto max-h-[500px] text-left" dir="ltr">
                {JSON.stringify(selectedSnapshot.content, null, 2)} {/* שימוש ב-content */}
              </pre>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground border-2 border-dashed border-border rounded-xl">
              <FileJson className="w-12 h-12 mb-3 opacity-20" />
              <p>בחר חברה מהרשימה לצפייה בנתונים הגולמיים</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}