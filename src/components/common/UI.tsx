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
    className={`glass-panel rounded-[18px] transition-all duration-200 ${
      onClick ? 'cursor-pointer hover:border-[#b8986b]/45 dark:hover:border-[#d3b88f]/35' : ''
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
}> = ({ name, src, color = '#8A799A', size = 'md', className = '' }) => {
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
        referrerPolicy="no-referrer"
        className={`${sizeClass} rounded-full object-cover object-top shrink-0 ring-1 ring-black/10 dark:ring-white/15 ${className}`}
      />
    );
  }

  return (
    <div
      style={{ backgroundColor: color }}
      className={`${sizeClass} rounded-full shrink-0 flex items-center justify-center text-white font-medium tracking-wide select-none ring-1 ring-white/25 ${className}`}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
};

export function getBookingStatusStyle(status: BookingStatus): {
  text: string;
  dot: string;
  surface: string;
  hex: string;
} {
  switch (status) {
    case 'new_request':
      return {
        text: 'text-[#6e5c7e] dark:text-[#c7b6d6]',
        dot: 'bg-[#8a799a]',
        surface: 'bg-[#ede7f2]/85 dark:bg-[#3a3044]/75 border-[#8a799a]/35',
        hex: '#8a799a',
      };
    case 'confirmed':
      return {
        text: 'text-[#51695a] dark:text-[#9ab7a5]',
        dot: 'bg-[#6b8273]',
        surface: 'bg-[#e6efe9]/85 dark:bg-[#2a362e]/75 border-[#6b8273]/35',
        hex: '#6b8273',
      };
    case 'checked_in':
      return {
        text: 'text-[#876a40] dark:text-[#e0c79e]',
        dot: 'bg-[#b8986b]',
        surface: 'bg-[#f4ecdf]/90 dark:bg-[#3d3324]/75 border-[#b8986b]/40',
        hex: '#b8986b',
      };
    case 'in_progress':
      return {
        text: 'text-[#8d5a62] dark:text-[#dfb0b7]',
        dot: 'bg-[#b8848c]',
        surface: 'bg-[#f5e7e9]/90 dark:bg-[#3e2a2e]/75 border-[#b8848c]/40',
        hex: '#b8848c',
      };
    case 'completed':
      return {
        text: 'text-[#54524f] dark:text-[#b9b2ab]',
        dot: 'bg-[#7d7670]',
        surface: 'bg-[#edeae5]/90 dark:bg-[#2e2b29]/80 border-[#7d7670]/30',
        hex: '#7d7670',
      };
    case 'cancelled':
      return {
        text: 'text-[#9e4747] dark:text-[#e59898]',
        dot: 'bg-[#b85c5c]',
        surface: 'bg-[#f6e8e8]/90 dark:bg-[#3b2525]/75 border-[#b85c5c]/35',
        hex: '#b85c5c',
      };
    case 'no_show':
      return {
        text: 'text-[#8a6544] dark:text-[#d9b492]',
        dot: 'bg-[#a67b54]',
        surface: 'bg-[#f3eae1]/90 dark:bg-[#392d22]/75 border-[#a67b54]/35',
        hex: '#a67b54',
      };
  }
}

export function getProStatusColor(status: ProAvailabilityStatus): {
  text: string;
  bar: string;
} {
  switch (status) {
    case 'available':
      return { text: 'text-[#4e6d59] dark:text-[#98bda6]', bar: 'bg-[#6b8273]' };
    case 'busy':
      return { text: 'text-[#8d5a62] dark:text-[#dfb0b7]', bar: 'bg-[#b8848c]' };
    case 'on_break':
      return { text: 'text-[#8c6e42] dark:text-[#dfc396]', bar: 'bg-[#b8986b]' };
    case 'off_duty':
      return { text: 'text-[#786f67] dark:text-[#9e948c]', bar: 'bg-[#8c837b]' };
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
        text: 'text-[#4a6955] dark:text-[#9bc0a9]',
        surface: 'bg-[#e9f1ec]/80 dark:bg-[#253129]/70 border-[#6b8273]/30',
        indicator: 'bg-[#6b8273]',
      };
    case 'occupied':
      return {
        text: 'text-[#8c5760] dark:text-[#e2b0b8]',
        surface: 'bg-[#f6e9eb]/85 dark:bg-[#3b282c]/70 border-[#b8848c]/35',
        indicator: 'bg-[#b8848c]',
      };
    case 'reserved':
      return {
        text: 'text-[#8b6c3f] dark:text-[#e0c496]',
        surface: 'bg-[#f6eee2]/85 dark:bg-[#3a3022]/70 border-[#b8986b]/35',
        indicator: 'bg-[#b8986b]',
      };
    case 'unavailable':
      return {
        text: 'text-[#706861] dark:text-[#9b9187]',
        surface: 'bg-[#eae6e0]/75 dark:bg-[#282523]/70 border-[#786f67]/25',
        indicator: 'bg-[#8c837b]',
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
      <h1 className="font-display text-3xl sm:text-[34px] font-semibold tracking-tight text-[#231f1d] dark:text-[#f3eee8] leading-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="text-sm text-[#786f67] dark:text-[#9b9187] mt-1">{subtitle}</p>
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
        className="absolute inset-0 bg-[#1a1614]/35 dark:bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside
        className={`relative w-full ${widthClass} h-full glass-panel-strong flex flex-col animate-fade-in shadow-2xl border-l border-[#786a5e]/20 dark:border-white/10`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#786a5e]/15 dark:border-white/10 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8] truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#786f67] dark:text-[#9b9187] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-xl text-[#786f67] hover:text-[#231f1d] dark:text-[#9b9187] dark:hover:text-[#f3eee8] hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-[#786a5e]/15 dark:border-white/10 shrink-0 bg-[#fffcfa]/60 dark:bg-[#1e1a18]/60">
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
        className="absolute inset-0 bg-[#1a1614]/40 dark:bg-black/65 backdrop-blur-[3px]"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${maxWidth} max-h-[90vh] flex flex-col glass-panel-strong rounded-[20px] overflow-hidden animate-fade-in`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#786a5e]/15 dark:border-white/10">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#231f1d] dark:text-[#f3eee8]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#786f67] dark:text-[#9b9187] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#786f67] hover:text-[#231f1d] dark:text-[#9b9187] dark:hover:text-[#f3eee8] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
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
    <p className="text-sm text-[#5c534c] dark:text-[#c9bfb5] leading-relaxed mb-6">{message}</p>
    <div className="flex items-center justify-end gap-3">
      <button
        onClick={onClose}
        className="px-4 py-2 text-sm font-medium rounded-xl border border-[#786a5e]/20 dark:border-white/15 text-[#231f1d] dark:text-[#f3eee8] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
      >
        {cancelLabel}
      </button>
      <button
        onClick={() => {
          onConfirm();
          onClose();
        }}
        className={`px-4 py-2 text-sm font-medium rounded-xl text-white transition-colors ${
          destructive
            ? 'bg-[#a94d4d] hover:bg-[#914040]'
            : 'bg-[#2d2622] dark:bg-[#d3b88f] dark:text-[#1d1917] hover:opacity-90'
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
    <div className="w-12 h-12 rounded-2xl bg-[#efe9e0] dark:bg-white/5 flex items-center justify-center text-[#786f67] dark:text-[#9b9187] mb-3">
      {icon}
    </div>
    <p className="text-base font-medium text-[#231f1d] dark:text-[#f3eee8]">{title}</p>
    {description && (
      <p className="text-sm text-[#786f67] dark:text-[#9b9187] mt-1 max-w-sm">{description}</p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const InputClass =
  'w-full rounded-xl px-3.5 py-2.5 text-sm bg-white/80 dark:bg-[#231f1d]/85 border border-[#786a5e]/20 dark:border-white/12 text-[#231f1d] dark:text-[#f3eee8] placeholder:text-[#968c83] focus:outline-none focus:ring-2 focus:ring-[#6e5c7e]/35 dark:focus:ring-[#a995bb]/40 transition-shadow';

export const PrimaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode }
> = ({ className = '', children, ...props }) => (
  <button
    {...props}
    className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[#2d2622] text-[#f9f6f1] hover:bg-[#3f3630] dark:bg-[#d3b88f] dark:text-[#1b1715] dark:hover:bg-[#dfc8a4] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${className}`}
  >
    {children}
  </button>
);

export const SecondaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode }
> = ({ className = '', children, ...props }) => (
  <button
    {...props}
    className={`inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium glass-subtle text-[#231f1d] dark:text-[#f3eee8] hover:bg-white/90 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 ${className}`}
  >
    {children}
  </button>
);
