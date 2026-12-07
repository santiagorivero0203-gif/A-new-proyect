/**
 * ==============================================================================
 * BOTÓN REUTILIZABLE PARA COMPARTIR ENLACE DIRECTO DE UN QUIZ
 * ==============================================================================
 * Genera y copia al portapapeles la URL individual de cualquier quiz o guía,
 * mostrando confirmación visual inmediata («Link copiado») y soporte opcional
 * para hoja de compartir nativa del navegador móvil.
 * ==============================================================================
 */

import React, { useEffect, useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';
import {
  copyQuizShareLink,
  nativeShareQuizLink,
  type SharedQuizDescriptor,
} from '../../utils/quizShareLinks';

interface ShareQuizButtonProps {
  descriptor: SharedQuizDescriptor;
  shareTitle?: string;
  variant?: 'light' | 'dark' | 'subtle' | 'icon';
  compact?: boolean;
  showNativeShare?: boolean;
  className?: string;
}

/**
 * Botón de acción limpia para copiar o compartir el enlace directo de un quiz.
 */
export const ShareQuizButton: React.FC<ShareQuizButtonProps> = ({
  descriptor,
  shareTitle,
  variant = 'light',
  compact = false,
  showNativeShare = false,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const res = await copyQuizShareLink(descriptor);
    if (res.copied) {
      setCopied(true);
    }
  };

  const handleNativeShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const res = await nativeShareQuizLink(descriptor, shareTitle);
    if (res.shared) {
      setCopied(true);
    }
  };

  const canNativeShare =
    showNativeShare &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function';

  const variantClasses = (() => {
    if (copied) {
      return variant === 'dark'
        ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
        : 'bg-emerald-50 text-emerald-700 border-emerald-300';
    }
    switch (variant) {
      case 'dark':
        return 'bg-white/10 hover:bg-white/20 text-white border-white/20';
      case 'subtle':
        return 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200';
      case 'icon':
        return 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200';
      case 'light':
      default:
        return 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200/90 shadow-soft-xs';
    }
  })();

  return (
    <div className={`inline-flex items-center gap-1 ${className}`}>
      <button
        type="button"
        onClick={handleCopy}
        title={copied ? 'Enlace copiado al portapapeles' : 'Copiar link directo para compartir este quiz'}
        className={`rounded-xl border font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.97] ${
          variant === 'icon'
            ? 'p-2'
            : compact
              ? 'px-2.5 py-2 text-[11px]'
              : 'px-3 py-2 text-xs'
        } ${variantClasses}`}
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Link2 className="w-3.5 h-3.5 shrink-0" />
        )}
        {variant !== 'icon' && (
          <span>{copied ? '¡Link copiado!' : compact ? 'Compartir' : 'Compartir link'}</span>
        )}
      </button>

      {canNativeShare && (
        <button
          type="button"
          onClick={handleNativeShare}
          title="Compartir mediante app del dispositivo"
          className={`p-2 rounded-xl border transition-all cursor-pointer active:scale-[0.97] ${variantClasses}`}
        >
          <Share2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

