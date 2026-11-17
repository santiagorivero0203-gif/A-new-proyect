/**
 * ==============================================================================
 * UTILIDAD DE EXPORTACIÓN A CALENDARIO NATIVO (iCalendar RFC 5545 - .ics)
 * ==============================================================================
 * Convierte el horario semanal de clases, las evaluaciones programadas y las
 * tareas/recordatorios pendientes en un archivo .ics estándar compatible con:
 * - Apple Calendar (iOS / iPadOS / macOS) y su Widget de Pantalla de Inicio
 * - Google Calendar
 * - Outlook
 * ==============================================================================
 */

import type {
  ClassScheduleBlock,
  DayOfWeek,
  EvaluationEvent,
  StudyReminder,
} from '../types/academicPlanner.types';

/** Mapeo de días de la semana CPE al estándar iCalendar BYDAY */
const ICAL_DAY_MAP: Record<DayOfWeek, string> = {
  LUNES: 'MO',
  MARTES: 'TU',
  MIERCOLES: 'WE',
  JUEVES: 'TH',
  VIERNES: 'FR',
  SABADO: 'SA',
};

/** Índice JS getDay() (0 = Domingo, 1 = Lunes ... 6 = Sábado) */
const JS_DAY_INDEX: Record<DayOfWeek, number> = {
  LUNES: 1,
  MARTES: 2,
  MIERCOLES: 3,
  JUEVES: 4,
  VIERNES: 5,
  SABADO: 6,
};

/**
 * Escapa caracteres especiales según RFC 5545 (comas, punto y coma, saltos de línea).
 */
function escapeIcalText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Formatea una fecha en formato local flotante YYYYMMDDTHHMMSS
 * (sin 'Z' para que Apple Calendar respete la zona horaria local del dispositivo).
 */
function formatLocalIcalDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `T${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

/**
 * Formatea una fecha en formato UTC YYYYMMDDTHHMMSSZ para DTSTAMP.
 */
function formatUtcIcalTimestamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

/**
 * Parsea una hora en formato "HH:MM" o "HH:MM AM/PM" a { hours, minutes }.
 */
function parseTimeString(timeStr?: string): { hours: number; minutes: number } {
  if (!timeStr) return { hours: 8, minutes: 0 };

  const trimmed = timeStr.trim().toUpperCase();
  const isPM = trimmed.includes('PM');
  const isAM = trimmed.includes('AM');
  const clean = trimmed.replace(/\s*(AM|PM)\s*/g, '');
  const [hRaw, mRaw] = clean.split(':').map(Number);

  let hours = Number.isFinite(hRaw) ? hRaw : 8;
  const minutes = Number.isFinite(mRaw) ? mRaw : 0;

  if (isPM && hours < 12) hours += 12;
  if (isAM && hours === 12) hours = 0;

  return { hours, minutes };
}

/**
 * Calcula la fecha más próxima (hoy o en los próximos 6 días) para un DayOfWeek dado.
 */
function getNextOccurrenceForDay(dayOfWeek: DayOfWeek, referenceDate: Date = new Date()): Date {
  const targetIndex = JS_DAY_INDEX[dayOfWeek];
  const currentIndex = referenceDate.getDay();
  const diffDays = (targetIndex - currentIndex + 7) % 7;

  const result = new Date(referenceDate);
  result.setDate(referenceDate.getDate() + diffDays);
  return result;
}

export interface IcsExportOptions {
  classes?: ClassScheduleBlock[];
  evaluations?: EvaluationEvent[];
  reminders?: StudyReminder[];
  calendarName?: string;
  includeClasses?: boolean;
  includeEvaluations?: boolean;
  includeReminders?: boolean;
}

/**
 * Genera el contenido completo de un archivo .ics (RFC 5545).
 */
export function generateIcsCalendar(options: IcsExportOptions): string {
  const {
    classes = [],
    evaluations = [],
    reminders = [],
    calendarName = 'CPE - Horario y Tareas',
    includeClasses = true,
    includeEvaluations = true,
    includeReminders = true,
  } = options;

  const dtStamp = formatUtcIcalTimestamp(new Date());
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Centro de Productividad Estudiantil//Calendario Nativo//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcalText(calendarName)}`,
  ];

  // 1. Clases Semanales Recurrentes (RRULE:FREQ=WEEKLY)
  if (includeClasses) {
    classes.forEach((block) => {
      const dayCode = ICAL_DAY_MAP[block.dayOfWeek];
      if (!dayCode) return;

      const baseDate = getNextOccurrenceForDay(block.dayOfWeek);
      const startParsed = parseTimeString(block.startTime);
      const endParsed = parseTimeString(block.endTime);

      const startDate = new Date(baseDate);
      startDate.setHours(startParsed.hours, startParsed.minutes, 0, 0);

      const endDate = new Date(baseDate);
      endDate.setHours(endParsed.hours, endParsed.minutes, 0, 0);
      if (endDate <= startDate) {
        endDate.setTime(startDate.getTime() + 60 * 60 * 1000);
      }

      const locationParts = [block.classroom, block.building].filter(Boolean);
      const descriptionParts = [
        `Modalidad: ${block.modality}`,
        block.professor ? `Docente: ${block.professor}` : '',
      ].filter(Boolean);

      lines.push(
        'BEGIN:VEVENT',
        `UID:cpe-class-${block.id}@cpestudio.app`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART:${formatLocalIcalDateTime(startDate)}`,
        `DTEND:${formatLocalIcalDateTime(endDate)}`,
        `RRULE:FREQ=WEEKLY;BYDAY=${dayCode}`,
        `SUMMARY:${escapeIcalText(block.subject)}`,
        ...(locationParts.length > 0 ? [`LOCATION:${escapeIcalText(locationParts.join(' · '))}`] : []),
        ...(descriptionParts.length > 0 ? [`DESCRIPTION:${escapeIcalText(descriptionParts.join('\n'))}`] : []),
        'STATUS:CONFIRMED',
        'END:VEVENT'
      );
    });
  }

  // 2. Evaluaciones, Parciales y Entregas Programadas
  if (includeEvaluations) {
    evaluations.forEach((ev) => {
      const dateMatch = ev.date?.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (!dateMatch) return;

      const year = Number(dateMatch[1]);
      const month = Number(dateMatch[2]) - 1;
      const day = Number(dateMatch[3]);
      const { hours, minutes } = parseTimeString(ev.time);

      const startDate = new Date(year, month, day, hours, minutes, 0, 0);
      const endDate = new Date(startDate.getTime() + 90 * 60 * 1000);

      const descLines = [
        `Asignatura: ${ev.subject}`,
        `Tipo: ${ev.type}`,
        `Ponderación: ${ev.weightPercentage}%`,
        ev.topics?.length ? `Temas: ${ev.topics.join(', ')}` : '',
        ev.notes ? `Notas: ${ev.notes}` : '',
      ].filter(Boolean);

      lines.push(
        'BEGIN:VEVENT',
        `UID:cpe-eval-${ev.id}@cpestudio.app`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART:${formatLocalIcalDateTime(startDate)}`,
        `DTEND:${formatLocalIcalDateTime(endDate)}`,
        `SUMMARY:${escapeIcalText(`[${ev.type}] ${ev.subject}: ${ev.title}`)}`,
        ...(ev.location ? [`LOCATION:${escapeIcalText(ev.location)}`] : []),
        `DESCRIPTION:${escapeIcalText(descLines.join('\n'))}`,
        'BEGIN:VALARM',
        'TRIGGER:-P1D',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcalText(`Mañana: ${ev.title} (${ev.subject})`)}`,
        'END:VALARM',
        'STATUS:CONFIRMED',
        'END:VEVENT'
      );
    });
  }

  // 3. Tareas y Recordatorios Pendientes con fecha ISO válida
  if (includeReminders) {
    reminders
      .filter((r) => !r.completed)
      .forEach((rem) => {
        const dateMatch = rem.dueDate?.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (!dateMatch) return;

        const year = Number(dateMatch[1]);
        const month = Number(dateMatch[2]) - 1;
        const day = Number(dateMatch[3]);

        const startDate = new Date(year, month, day, 18, 0, 0, 0);
        const endDate = new Date(year, month, day, 18, 45, 0, 0);

        lines.push(
          'BEGIN:VEVENT',
          `UID:cpe-task-${rem.id}@cpestudio.app`,
          `DTSTAMP:${dtStamp}`,
          `DTSTART:${formatLocalIcalDateTime(startDate)}`,
          `DTEND:${formatLocalIcalDateTime(endDate)}`,
          `SUMMARY:${escapeIcalText(`Tarea (${rem.priority}): ${rem.title}`)}`,
          `DESCRIPTION:${escapeIcalText(`Asignatura: ${rem.subject}\nPrioridad: ${rem.priority}`)}`,
          'BEGIN:VALARM',
          'TRIGGER:-PT2H',
          'ACTION:DISPLAY',
          `DESCRIPTION:${escapeIcalText(`Recordatorio CPE: ${rem.title}`)}`,
          'END:VALARM',
          'STATUS:CONFIRMED',
          'END:VEVENT'
        );
      });
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/**
 * Descarga (o comparte en iOS/móvil vía Web Share API si está disponible) el archivo .ics.
 */
export async function exportAndDownloadIcs(
  options: IcsExportOptions,
  filename = 'horario-cpe.ics'
): Promise<{ exported: boolean; method: 'share' | 'download' }> {
  const icsContent = generateIcsCalendar(options);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });

  // En iOS Safari / Capacitor WebView, navigator.share con File permite abrir directo con Apple Calendar
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof File !== 'undefined') {
    try {
      const file = new File([blob], filename, { type: 'text/calendar' });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Horario y Tareas CPE',
          text: 'Importar mi horario semanal y entregas al Calendario.',
        });
        return { exported: true, method: 'share' };
      }
    } catch (err) {
      // Si el usuario cancela el share sheet o no está soportado, continuamos con descarga estándar
      if ((err as Error)?.name === 'AbortError') {
        return { exported: false, method: 'share' };
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return { exported: true, method: 'download' };
}

