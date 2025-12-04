import { toast } from "sonner";
import { Terminal, AlertTriangle, CheckCircle, Info, ShieldAlert } from "lucide-react";

type NotificationType = "info" | "success" | "warning" | "error" | "system";

export const notify = (title: string, message: string, type: NotificationType = "info") => {
  toast.custom((t) => (
    <div className={`
      bg-card border p-4 rounded-sm shadow-lg w-full max-w-md relative overflow-hidden
      ${type === 'error' || type === 'warning' ? 'border-destructive/50 shadow-[0_0_15px_rgba(255,0,85,0.2)]' : 'border-primary/50 shadow-[0_0_15px_rgba(0,255,65,0.2)]'}
    `}>
      <div className={`absolute top-0 left-0 w-1 h-full animate-pulse ${type === 'error' || type === 'warning' ? 'bg-destructive' : 'bg-primary'}`} />
      <div className="flex gap-3">
        <div className={`p-2 rounded-full h-fit ${type === 'error' || type === 'warning' ? 'bg-destructive/20' : 'bg-primary/20'}`}>
          {type === 'system' && <Terminal className="w-4 h-4 text-primary" />}
          {type === 'info' && <Info className="w-4 h-4 text-primary" />}
          {type === 'success' && <CheckCircle className="w-4 h-4 text-primary" />}
          {type === 'warning' && <AlertTriangle className="w-4 h-4 text-destructive" />}
          {type === 'error' && <ShieldAlert className="w-4 h-4 text-destructive" />}
        </div>
        <div>
          <h4 className={`font-bold font-mono text-sm mb-1 ${type === 'error' || type === 'warning' ? 'text-destructive' : 'text-primary'}`}>
            {title.toUpperCase()}
          </h4>
          <p className="text-muted-foreground text-xs font-mono leading-relaxed">
            {message}
          </p>
        </div>
      </div>
    </div>
  ));
};

export const educationalTip = (topic: string, tip: string) => {
  notify("DICA DE INTELIGÊNCIA", `[${topic}] ${tip}`, "info");
};
