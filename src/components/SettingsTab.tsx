import { useState } from 'react';
import { Settings, Cloud, RefreshCw, CheckCircle, AlertCircle, Database, Key, Server } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export function SettingsTab() {
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsSyncing(false);
    toast.success('סנכרון לענן הושלם בהצלחה');
  };

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">הגדרות מערכת</h2>
        <p className="text-muted-foreground mt-1">ניהול תצורת המערכת והחיבורים</p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatusCard
          title="חיבור לענן"
          description="MongoDB Atlas"
          status="connected"
          icon={<Cloud className="w-5 h-5" />}
        />
        <StatusCard
          title="מנוע AI"
          description="GPT-4 Turbo"
          status="connected"
          icon={<Server className="w-5 h-5" />}
        />
        <StatusCard
          title="מאגר מקומי"
          description="company_snapshots/"
          status="connected"
          icon={<Database className="w-5 h-5" />}
        />
        <StatusCard
          title="API Keys"
          description="מוגדר דרך .env"
          status="warning"
          icon={<Key className="w-5 h-5" />}
        />
      </div>

      {/* Configuration Info */}
      <div className="report-box animate-slide-up delay-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">תצורת מערכת</h3>
            <p className="text-sm text-muted-foreground">הניהול מתבצע דרך קובץ .env</p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-muted/50 mb-6">
          <p className="text-sm text-muted-foreground leading-relaxed">
            התצורה של המערכת מנוהלת דרך קובץ ה-.env בתיקיית השורש של הפרויקט.
            שם ניתן להגדיר מפתחות API, כתובות שרתים, והגדרות נוספות.
          </p>
        </div>

        <div className="space-y-3">
          <ConfigItem name="MONGODB_URI" status="configured" />
          <ConfigItem name="OPENAI_API_KEY" status="configured" />
          <ConfigItem name="SCRAPER_API_KEY" status="configured" />
        </div>
      </div>

      {/* Sync Action */}
      <div className="report-box animate-slide-up delay-200">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">סנכרון נתונים</h3>
            <p className="text-sm text-muted-foreground">העלאת כל הנתונים המקומיים לענן</p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-6">
          פעולה זו תעלה את כל הקבצים המקומיים מתיקיית company_snapshots
          לבסיס הנתונים בענן (MongoDB).
        </p>

        <Button
          onClick={handleSync}
          disabled={isSyncing}
          variant="gradient"
          size="lg"
        >
          {isSyncing ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              מסנכרן...
            </>
          ) : (
            <>
              <Cloud className="w-5 h-5" />
              סנכרן הכל לענן
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

function StatusCard({
  title,
  description,
  status,
  icon,
}: {
  title: string;
  description: string;
  status: 'connected' | 'warning' | 'error';
  icon: React.ReactNode;
}) {
  const statusConfig = {
    connected: {
      bg: 'bg-success/10',
      text: 'text-success',
      icon: <CheckCircle className="w-4 h-4" />,
      label: 'מחובר',
    },
    warning: {
      bg: 'bg-warning/10',
      text: 'text-warning',
      icon: <AlertCircle className="w-4 h-4" />,
      label: 'בדיקה נדרשת',
    },
    error: {
      bg: 'bg-destructive/10',
      text: 'text-destructive',
      icon: <AlertCircle className="w-4 h-4" />,
      label: 'שגיאה',
    },
  };

  const config = statusConfig[status];

  return (
    <div className="report-box animate-slide-up">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            {icon}
          </div>
          <div>
            <p className="font-medium text-foreground">{title}</p>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${config.bg} ${config.text}`}>
          {config.icon}
          <span className="text-xs font-medium">{config.label}</span>
        </div>
      </div>
    </div>
  );
}

function ConfigItem({ name, status }: { name: string; status: 'configured' | 'missing' }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-sidebar/5 border border-border">
      <code className="text-sm font-mono text-foreground" dir="ltr">{name}</code>
      <span className={`text-xs font-medium ${status === 'configured' ? 'text-success' : 'text-destructive'}`}>
        {status === 'configured' ? '✓ מוגדר' : '✗ חסר'}
      </span>
    </div>
  );
}
