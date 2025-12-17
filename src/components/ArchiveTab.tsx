import { useState } from 'react';
import { FileJson, Download, Eye, Calendar, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Snapshot {
  id: string;
  filename: string;
  company: string;
  created_at: string;
  content: object;
}

const mockSnapshots: Snapshot[] = [
  {
    id: '1',
    filename: 'techventures_2024-01-15.json',
    company: 'TechVentures',
    created_at: '2024-01-15T10:30:00Z',
    content: { founders: 'אורי דוידוב', model: 'B2B SaaS' },
  },
  {
    id: '2',
    filename: 'financehub_2024-01-14.json',
    company: 'FinanceHub',
    created_at: '2024-01-14T14:20:00Z',
    content: { founders: 'יונתן לוי', model: 'B2C App' },
  },
  {
    id: '3',
    filename: 'datastream_2024-01-13.json',
    company: 'DataStream',
    created_at: '2024-01-13T09:15:00Z',
    content: { founders: 'מיכאל רוזן', model: 'Enterprise' },
  },
];

export function ArchiveTab() {
  const [snapshots] = useState<Snapshot[]>(mockSnapshots);
  const [selectedSnapshot, setSelectedSnapshot] = useState<Snapshot | null>(null);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">ארכיון מקומי</h2>
        <p className="text-muted-foreground mt-1">גיבויים מקומיים של ניתוחים קודמים</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Files List */}
        <div className="report-box animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-primary" />
              קבצים שמורים
            </h3>
            <span className="text-sm text-muted-foreground">{snapshots.length} קבצים</span>
          </div>

          <div className="space-y-3">
            {snapshots.map((snapshot) => (
              <div
                key={snapshot.id}
                onClick={() => setSelectedSnapshot(snapshot)}
                className={`p-4 rounded-lg border transition-all cursor-pointer ${
                  selectedSnapshot?.id === snapshot.id
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50 hover:bg-muted/30'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent flex-shrink-0">
                    <FileJson className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate" dir="ltr">
                      {snapshot.filename}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(snapshot.created_at).toLocaleDateString('he-IL')}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Preview */}
        <div className="report-box animate-slide-up delay-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary" />
              תצוגה מקדימה
            </h3>
            {selectedSnapshot && (
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4" />
                הורד
              </Button>
            )}
          </div>

          {selectedSnapshot ? (
            <div className="animate-fade-in">
              <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 mb-4">
                <FileJson className="w-8 h-8 text-accent" />
                <div>
                  <p className="font-medium text-foreground">{selectedSnapshot.company}</p>
                  <p className="text-sm text-muted-foreground" dir="ltr">{selectedSnapshot.filename}</p>
                </div>
              </div>
              <pre className="bg-sidebar text-sidebar-foreground p-4 rounded-lg text-xs overflow-auto max-h-80" dir="ltr">
                {JSON.stringify(selectedSnapshot.content, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <FileJson className="w-16 h-16 mb-4 opacity-20" />
              <p>בחר קובץ לתצוגה מקדימה</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
