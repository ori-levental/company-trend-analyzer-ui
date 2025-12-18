import { useState, useEffect } from 'react';
import { FileJson, Eye, FolderOpen, Clock } from 'lucide-react';
import {apiBaseUrl} from '@/config'

interface CompanySnapshot {
  _id: string;
  name: string;
  created_at: string;
  content: object;
}

export function ArchiveTab() {
  const [snapshots, setSnapshots] = useState<CompanySnapshot[]>([]);
  const [selectedSnapshot, setSelectedSnapshot] = useState<CompanySnapshot | null>(null);

  useEffect(() => {
    void fetch(`${apiBaseUrl}'/companies`)
      .then(res => res.json())
      .then(data => setSnapshots(data.data || []));
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-right">
      <div className="report-box">
        <h3 className="text-lg font-semibold flex items-center gap-2 mb-6 justify-end">
          היסטוריית קבצים בענן <FolderOpen className="text-primary" />
        </h3>
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {snapshots.map((item) => (
            <div
              key={item._id}
              onClick={() => setSelectedSnapshot(item)}
              className={`p-4 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${selectedSnapshot?._id === item._id ? 'border-primary bg-primary/5' : 'border-border'}`}
            >
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono">
                <Clock className="w-3 h-3" />
                {new Date(item.created_at).toLocaleDateString('he-IL')}
              </div>
              <div className="flex items-center gap-3">
                <p className="font-medium text-foreground">{item.name}</p>
                <FileJson className="text-accent w-5 h-5" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="report-box">
        <h3 className="text-lg font-semibold flex items-center gap-2 mb-6 justify-end">
          תצוגת JSON גולמי <Eye className="text-primary" />
        </h3>
        {selectedSnapshot ? (
          <pre className="bg-sidebar text-sidebar-foreground p-4 rounded-lg text-xs overflow-auto max-h-[500px] text-left" dir="ltr">
            {JSON.stringify(selectedSnapshot.content, null, 2)}
          </pre>
        ) : <div className="text-center py-24 opacity-20">בחר סריקה מהרשימה</div>}
      </div>
    </div>
  );
}