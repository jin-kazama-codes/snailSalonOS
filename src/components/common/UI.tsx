import React from 'react';
import { X } from 'lucide-react';
import { BookingStatus, ProAvailabilityStatus, WorkstationStatus } from '../../types';
import { getInitials } from '../../utils/format';

export const GlassCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className = '', onClick }) => (
  <div
    onClick={onClick}
    className={`glass-panel rounded-[18px] transition-[transform,border-color,box-shadow] duration-200 ${
      onClick
        ? 'cursor-pointer hover:border-[#087D57]/40 dark:hover:border-[#20D995]/45 hover:-translate-y-[1px]'
        : ''
    } ${className}`}
  >
    {children}
  </div>
);

export const Avatar: React.FC<{
  name: string;
  src?: string;
  color?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}> = ({ name, src, color = '#087D57', size = 'md', className = '' }) => {
  const sizeClass = {
    xs: 'w-7 h-7 text-[11px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  }[size];

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className={`${sizeClass} rounded-full object-cover object-top shrink-0 ring-1 ring-[#17251D]/10 dark:ring-[#20D995]/25 ${className}`}
      />
    );
  }

  return (
    <div
      style={{ backgroundColor: color }}
      className={`${sizeClass} rounded-full shrink-0 flex items-center justify-center text-white font-semibold tracking-wide select-none ring-1 ring-white/20 ${className}`}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
};

/**
 * Consistent Calendar, Kanban & Dashboard Status Color Tokens:
 * - Confirmed: Amber (#FFB020 / #D99A18)
 * - Available: Neon Lime (#B7FF4A / #6A9D35)
 * - In Progress: Emerald (#20D995 / #087D57)
 * - Pending (new_request / checked_in): Violet (#A78BFA / #6D28D9)
 * - Cancelled: Muted Red (#E06C75 / #B4434B)
 * - Completed: Soft Teal (#4FD1C5 / #0F766E)
 */
export function getBookingStatusStyle(status: BookingStatus): {
  text: string;
  dot: string;
  surface: string;
  hex: string;
} {
  switch (status) {
    case 'confirmed':
      return {
        text: 'text-[#9A6B0A] dark:text-[#FFB020]',
        dot: 'bg-[#D99A18] dark:bg-[#FFB020]',
        surface:
          'bg-[#FFF6E0]/92 dark:bg-[#FFB020]/14 border-[#D99A18]/35 dark:border-[#FFB020]/40',
        hex: '#FFB020',
      };
    case 'in_progress':
      return {
        text: 'text-[#066345] dark:text-[#20D995]',
        dot: 'bg-[#087D57] dark:bg-[#20D995]',
        surface:
          'bg-[#E6F7F0]/92 dark:bg-[#20D995]/14 border-[#087D57]/35 dark:border-[#20D995]/40',
        hex: '#20D995',
      };
    case 'new_request':
      return {
        text: 'text-[#5B21B6] dark:text-[#C4B5FD]',
        dot: 'bg-[#6D28D9] dark:bg-[#A78BFA]',
        surface:
          'bg-[#F3EEFF]/92 dark:bg-[#A78BFA]/15 border-[#6D28D9]/30 dark:border-[#A78BFA]/40',
        hex: '#A78BFA',
      };
    case 'checked_in':
      return {
        text: 'text-[#6D28D9] dark:text-[#DDD6FE]',
        dot: 'bg-[#7C3AED] dark:bg-[#B794F4]',
        surface:
          'bg-[#EFE9FF]/92 dark:bg-[#8B5CF6]/18 border-[#7C3AED]/35 dark:border-[#A78BFA]/45',
        hex: '#9F7AEA',
      };
    case 'completed':
      return {
        text: 'text-[#0F615B] dark:text-[#4FD1C5]',
        dot: 'bg-[#0F766E] dark:bg-[#4FD1C5]',
        surface:
          'bg-[#E6F6F5]/92 dark:bg-[#4FD1C5]/14 border-[#0F766E]/32 dark:border-[#4FD1C5]/38',
        hex: '#4FD1C5',
      };
    case 'cancelled':
      return {
        text: 'text-[#9F363D] dark:text-[#F09299]',
        dot: 'bg-[#B4434B] dark:bg-[#E06C75]',
        surface:
          'bg-[#FCECEE]/92 dark:bg-[#E06C75]/14 border-[#B4434B]/32 dark:border-[#E06C75]/38',
        hex: '#E06C75',
      };
    case 'no_show':
      return {
        text: 'text-[#8F4A3D] dark:text-[#E8A598]',
        dot: 'bg-[#B56556] dark:bg-[#D98272]',
        surface:
          'bg-[#FAEEEB]/92 dark:bg-[#D98272]/14 border-[#B56556]/32 dark:border-[#D98272]/38',
        hex: '#D98272',
      };
  }
}

export function getProStatusColor(status: ProAvailabilityStatus): {
  text: string;
  bar: string;
} {
  switch (status) {
    case 'available':
      return {
        text: 'text-[#4D7A22] dark:text-[#B7FF4A]',
        bar: 'bg-[#6A9D35] dark:bg-[#B7FF4A]',
      };
    case 'busy':
      return {
        text: 'text-[#066345] dark:text-[#20D995]',
        bar: 'bg-[#087D57] dark:bg-[#20D995]',
      };
    case 'on_break':
      return {
        text: 'text-[#9A6B0A] dark:text-[#FFB020]',
        bar: 'bg-[#D99A18] dark:bg-[#FFB020]',
      };
    case 'off_duty':
      return {
        text: 'text-[#718078] dark:text-[#9BAFA2]',
        bar: 'bg-[#98A69E] dark:bg-[#496356]',
      };
  }
}

export function getWorkstationStatusColor(status: WorkstationStatus): {
  text: string;
  surface: string;
  indicator: string;
} {
  switch (status) {
    case 'available':
      return {
        text: 'text-[#4D7A22] dark:text-[#B7FF4A]',
        surface:
          'bg-[#EFF7E6]/88 dark:bg-[#B7FF4A]/10 border-[#6A9D35]/35 dark:border-[#B7FF4A]/35',
        indicator: 'bg-[#6A9D35] dark:bg-[#B7FF4A]',
      };
    case 'occupied':
      return {
        text: 'text-[#066345] dark:text-[#20D995]',
        surface:
          'bg-[#E6F7F0]/88 dark:bg-[#20D995]/12 border-[#087D57]/32 dark:border-[#20D995]/38',
        indicator: 'bg-[#087D57] dark:bg-[#20D995]',
      };
    case 'reserved':
      return {
        text: 'text-[#9A6B0A] dark:text-[#FFB020]',
        surface:
          'bg-[#FFF6E0]/90 dark:bg-[#FFB020]/12 border-[#D99A18]/35 dark:border-[#FFB020]/38',
        indicator: 'bg-[#D99A18] dark:bg-[#FFB020]',
      };
    case 'unavailable':
      return {
        text: 'text-[#718078] dark:text-[#9BAFA2]',
        surface:
          'bg-[#ECF1EA]/80 dark:bg-[#15241D]/75 border-[#DFE8DF] dark:border-[#294438]',
        indicator: 'bg-[#8FA096] dark:bg-[#496356]',
      };
  }
}

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
    <div>
      <h1 className="font-display text-3xl sm:text-[34px] font-semibold tracking-tight text-[#17251D] dark:text-[#F4F7F3] leading-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="text-sm text-[#718078] dark:text-[#9BAFA2] mt-1">{subtitle}</p>
      )}
    </div>
    {actions && <div className="flex items-center flex-wrap gap-2.5 shrink-0">{actions}</div>}
  </div>
);

export const SlideDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  widthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}> = ({ open, onClose, title, subtitle, widthClass = 'max-w-lg', children, footer }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-[#080D0B]/45 dark:bg-[#080D0B]/72 backdrop-blur-[4px]"
        onClick={onClose}
      />
      <aside
        className={`relative w-full ${widthClass} h-full glass-panel-strong flex flex-col animate-fade-in shadow-2xl border-l border-[#DFE8DF] dark:border-[#294438]`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#DFE8DF] dark:border-[#294438] shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-xl text-[#718078] hover:text-[#17251D] dark:text-[#9BAFA2] dark:hover:text-[#F4F7F3] hover:bg-[#087D57]/8 dark:hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-[#DFE8DF] dark:border-[#294438] shrink-0 bg-[#F4F7F1]/80 dark:bg-[#101B16]/90 backdrop-blur-md">
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#080D0B]/50 dark:bg-[#080D0B]/75 backdrop-blur-[5px]"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${maxWidth} max-h-[90vh] flex flex-col glass-panel-strong rounded-[20px] overflow-hidden animate-fade-in`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#DFE8DF] dark:border-[#294438]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#17251D] dark:text-[#F4F7F3]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#718078] dark:text-[#9BAFA2] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#718078] hover:text-[#17251D] dark:text-[#9BAFA2] dark:hover:text-[#F4F7F3] hover:bg-[#087D57]/8 dark:hover:bg-white/10 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

export const ConfirmModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
}> = ({ open, onClose, onConfirm, title, message, confirmLabel, cancelLabel, destructive }) => (
  <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
    <p className="text-sm text-[#4A5A51] dark:text-[#9BAFA2] leading-relaxed mb-6">{message}</p>
    <div className="flex items-center justify-end gap-3">
      <button
        onClick={onClose}
        className="px-4 py-2 text-sm font-medium rounded-xl border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3] hover:bg-[#087D57]/6 dark:hover:bg-white/5 transition-colors"
      >
        {cancelLabel}
      </button>
      <button
        onClick={() => {
          onConfirm();
          onClose();
        }}
        className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all ${
          destructive
            ? 'bg-[#B4434B] hover:bg-[#9B363E] text-white dark:bg-[#E06C75] dark:text-[#080D0B] dark:hover:bg-[#EA848C]'
            : 'btn-amber-glow'
        }`}
      >
        {confirmLabel}
      </button>
    </div>
  </Modal>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6">
    <div className="w-12 h-12 rounded-2xl bg-[#087D57]/10 dark:bg-[#20D995]/12 border border-[#087D57]/15 dark:border-[#20D995]/20 flex items-center justify-center text-[#087D57] dark:text-[#20D995] mb-3">
      {icon}
    </div>
    <p className="text-base font-medium text-[#17251D] dark:text-[#F4F7F3]">{title}</p>
    {description && (
      <p className="text-sm text-[#718078] dark:text-[#9BAFA2] mt-1 max-w-sm">{description}</p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const InputClass =
  'w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/90 dark:bg-[#101B16]/90 border border-[#DFE8DF] dark:border-[#294438] text-[#17251D] dark:text-[#F4F7F3] placeholder:text-[#718078]/75 dark:placeholder:text-[#9BAFA2]/60 focus:outline-none focus:ring-2 focus:ring-[#D99A18]/40 dark:focus:ring-[#FFB020]/40 focus:border-[#D99A18]/60 dark:focus:border-[#FFB020]/60 transition-all';

export const PrimaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode }
> = ({ className = '', children, ...props }) => (
  <button
    {...props}
    className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold btn-amber-glow transition-all whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer ${className}`}
  >
    {children}
  </button>
);

export const SecondaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode }
> = ({ className = '', children, ...props }) => (
  <button
    {...props}
    className={`inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium glass-subtle text-[#17251D] dark:text-[#F4F7F3] hover:border-[#087D57]/35 dark:hover:border-[#20D995]/40 hover:bg-white dark:hover:bg-[#17271F] transition-all whitespace-nowrap shrink-0 cursor-pointer ${className}`}
  >
    {children}
  </button>
);
