import { Annotation, MeasureUnit, PenType, ToolType } from '../types';

/** What the thickness slider and size presets control for a tool, and its range. */
export interface WidthSpec {
  min: number;
  max: number;
  step: number;
  default: number;
  presets: number[];
  label: string;
  unit: string;
}

const STROKE: WidthSpec = {
  min: 0.5,
  max: 20,
  step: 0.5,
  default: 2,
  presets: [1, 2, 4, 8],
  label: 'Thickness',
  unit: 'pt',
};

export const WIDTH_SPECS: Partial<Record<ToolType, WidthSpec>> = {
  pen: STROKE,
  highlighter: { min: 4, max: 48, step: 1, default: 16, presets: [8, 16, 26, 36], label: 'Thickness', unit: 'pt' },
  text: { min: 6, max: 72, step: 1, default: 16, presets: [12, 16, 22, 32], label: 'Font size', unit: 'pt' },
  rect: STROKE,
  circle: STROKE,
  line: STROKE,
  arrow: STROKE,
  measure: { min: 0.5, max: 6, step: 0.5, default: 1, presets: [0.5, 1, 2, 4], label: 'Thickness', unit: 'pt' },
};

/** Tools that share one width setting. */
export function widthKey(tool: ToolType): ToolType {
  return tool === 'circle' || tool === 'line' || tool === 'arrow' ? 'rect' : tool;
}

/** Tools that share one color setting (shapes share one; pen, highlighter, text, measure, cite keep their own). */
export function colorKey(tool: ToolType): ToolType {
  return tool === 'circle' || tool === 'line' || tool === 'arrow' ? 'rect' : tool;
}

export function toolSupportsColor(tool: ToolType): boolean {
  return !['select', 'pan', 'eraser'].includes(tool);
}

export const DEFAULT_TOOL_COLORS: Partial<Record<ToolType, string>> = {
  pen: '#1f1e1c',
  highlighter: '#e9b949',
  text: '#1f1e1c',
  rect: '#b9432f',
  measure: '#3f6e8c',
  cite: '#b9432f',
};

export function defaultToolWidths(): Partial<Record<ToolType, number>> {
  const out: Partial<Record<ToolType, number>> = {};
  for (const [tool, spec] of Object.entries(WIDTH_SPECS)) out[tool as ToolType] = spec!.default;
  return out;
}

export function defaultToolColors(): Partial<Record<ToolType, string>> {
  return { ...DEFAULT_TOOL_COLORS };
}

export const PRESET_COLORS: { hex: string; name: string }[] = [
  { hex: '#1f1e1c', name: 'Sumi ink' },
  { hex: '#b9432f', name: 'Vermilion' },
  { hex: '#3f6e8c', name: 'Indigo dye' },
  { hex: '#5b7f4a', name: 'Moss' },
  { hex: '#e9b949', name: 'Highlighter gold' },
  { hex: '#d97aa6', name: 'Sakura' },
  { hex: '#8a6fb0', name: 'Wisteria' },
  { hex: '#ffffff', name: 'White' },
];

export function quickColorsForTool(tool: ToolType): { hex: string; name: string }[] {
  if (tool === 'highlighter') {
    return [
      { hex: '#e9b949', name: 'Highlighter gold' },
      { hex: '#d97aa6', name: 'Sakura' },
      { hex: '#5b7f4a', name: 'Moss' },
      { hex: '#3f6e8c', name: 'Indigo dye' },
    ];
  }
  return [
    { hex: '#1f1e1c', name: 'Sumi ink' },
    { hex: '#b9432f', name: 'Vermilion' },
    { hex: '#3f6e8c', name: 'Indigo dye' },
    { hex: '#5b7f4a', name: 'Moss' },
  ];
}

export function annotationColor(ann: Annotation): string {
  return 'color' in ann ? ann.color : ann.strokeColor;
}

export function annotationWidth(ann: Annotation): number | null {
  switch (ann.type) {
    case 'pen':
    case 'highlighter':
      return ann.width;
    case 'text':
      return ann.fontSize;
    case 'rect':
    case 'circle':
    case 'line':
    case 'arrow':
    case 'measure':
      return ann.strokeWidth;
    case 'cite':
      return null;
  }
}

export function withAnnotationStyle(ann: Annotation, patch: { color?: string; width?: number }): Annotation {
  const next = { ...ann };
  if (patch.color) {
    if ('color' in next) next.color = patch.color;
    else next.strokeColor = patch.color;
  }
  if (patch.width !== undefined) {
    if (next.type === 'pen' || next.type === 'highlighter') next.width = patch.width;
    else if (next.type === 'text') next.fontSize = patch.width;
    else if (next.type !== 'cite') next.strokeWidth = patch.width;
  }
  return next;
}

export const PEN_TYPES: { type: PenType; label: string; hint: string }[] = [
  { type: 'ballpoint', label: 'Ballpoint', hint: 'Smooth, even line' },
  { type: 'fountain', label: 'Fountain', hint: 'Calligraphic, angled nib' },
  { type: 'marker', label: 'Marker', hint: 'Bold, flat, slightly translucent' },
  { type: 'pencil', label: 'Pencil', hint: 'Soft, textured graphite' },
  { type: 'dashed', label: 'Dashed', hint: 'Dashed line' },
];

export const MEASURE_UNITS: MeasureUnit[] = ['cm', 'mm', 'in'];

/** Page units are PDF points (1/72 inch). */
export function formatMeasurement(points: number, unit: MeasureUnit): string {
  const inches = points / 72;
  switch (unit) {
    case 'in':
      return `${inches.toFixed(2)} in`;
    case 'mm':
      return `${(inches * 25.4).toFixed(1)} mm`;
    default:
      return `${(inches * 2.54).toFixed(2)} cm`;
  }
}
