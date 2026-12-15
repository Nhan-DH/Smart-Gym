import { AlertTriangle, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ApiError } from '@/shared/api/error';
import { viDictionary } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/button';

export interface ErrorBannerProps {
  readonly error: unknown;
  readonly onRetry?: () => void;
  readonly className?: string;
}

export function ErrorBanner({ error, onRetry, className }: ErrorBannerProps) {
  const [showDetails, setShowDetails] = useState(false);

  const isApi = error instanceof ApiError;
  const code = isApi ? error.code : 'UNEXPECTED_ERROR';
  const message = isApi
    ? error.message
    : error instanceof Error
      ? error.message
      : viDictionary.errors.unknown;
  const traceId = isApi ? error.traceId : null;

  return (
    <div
      role="alert"
      className={cn(
        'rounded-xl border border-status-danger-border bg-status-danger-bg p-4 text-status-danger-fg',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-status-danger-fg">{message}</p>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-status-danger-fg">
              Mã lỗi: {code}
              {traceId ? ` · traceId: ${traceId}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isApi && error.details ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowDetails((prev) => !prev);
              }}
              aria-expanded={showDetails}
              className="text-status-danger-fg hover:bg-white/60"
            >
              {viDictionary.app.technicalDetails}
              {showDetails ? (
                <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              )}
            </Button>
          ) : null}
          {onRetry ? (
            <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              {viDictionary.app.retry}
            </Button>
          ) : null}
        </div>
      </div>

      {showDetails && isApi && error.details ? (
        <pre className="mt-3 overflow-x-auto rounded-lg border border-status-danger-border bg-surface p-3 font-mono text-xs text-ink">
          {JSON.stringify(error.details, null, 2)}
        </pre>
      ) : null}
    </div>
  );
}
