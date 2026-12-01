import React, { useEffect, useRef, useState } from 'react';
import {
  PanelLeft,
  FolderOpen,
  Save,
  Minus as ZoomOutIcon,
  Plus as ZoomInIcon,
  MoveHorizontal,
  Maximize,
  MousePointer2,
  Hand,
  Highlighter,
  PenTool,
  Type,
  Square,
  Circle,
  Minus,
  MoveRight,
  Eraser,
  Undo2,
  Redo2,
  Image as ImageIcon,
  ChevronDown,
  Loader2,
  Ruler,
  BookMarked,
  Pen,
  Pencil,
  Brush,
  Feather,
  Plus,
  FileDown,
  Check,
} from 'lucide-react';
import { Annotation, MeasureUnit, PenType, ToolType } from '../types';
import {
  annotationColor,
  annotationWidth,
  MEASURE_UNITS,
  PEN_TYPES,
  PRESET_COLORS,
  quickColorsForTool,
  toolSupportsColor,
  WIDTH_SPECS,
} from '../utils/tools';
import { Logo } from './Logo';

const PEN_ICONS: Record<PenType, React.ElementType> = {
  ballpoint: PenTool,
  fountain: Feather,
  marker: Brush,
  pencil: Pencil,
  dashed: Pen,
};

const SHAPES: { tool: ToolType; icon: React.ElementType; label: string; key: string }[] = [
  { tool: 'rect', icon: Square, label: 'Rectangle', key: 'R' },
  { tool: 'circle', icon: Circle, label: 'Ellipse', key: 'O' },
  { tool: 'line', icon: Minus, label: 'Line', key: 'L' },
  { tool: 'arrow', icon: MoveRight, label: 'Arrow', key: 'A' },
];

const ZOOM_PRESETS = [0.5, 0.75, 1, 1.25, 1.5, 2];

/** Closes a popover when clicking outside of it or pressing Escape. */
function useClickOutside(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);
  return ref;
}

const iconBtn =
  'relative h-8 min-w-8 px-1.5 inline-flex items-center justify-center gap-1.5 rounded-lg text-ink-2 hover:text-ink hover:bg-raised/80 active:scale-[0.96] transition-all duration-150 disabled:opacity-35 disabled:pointer-events-none';

const IconButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean; tone?: 'default' | 'accent' }
> = ({ active, tone = 'default', className = '', children, ...rest }) => (
  <button
    {...rest}
    className={`${iconBtn} ${
      active
        ? tone === 'accent'
          ? '!bg-accent/12 !text-accent ring-1 ring-accent/25 shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
          : '!bg-raised !text-ink ring-1 ring-line shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
        : ''
    } ${className}`}
  >
    {children}
  </button>
);

const Divider = () => <span className="w-px h-4 bg-line/90 mx-1 shrink-0" />;

const Popover: React.FC<{ children: React.ReactNode; align?: 'left' | 'center' | 'right'; className?: string }> = ({
  children,
  align = 'left',
  className = '',
}) => (
  <div
    className={`absolute top-full mt-2 z-50 bg-surface/95 backdrop-blur-xl border border-line rounded-xl shadow-[0_12px_32px_-12px_rgba(0,0,0,0.28),0_2px_6px_-2px_rgba(0,0,0,0.08)] ${
      align === 'left' ? 'left-0' : align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'
    } ${className}`}
  >
    {children}
  </div>
);

const MenuItem: React.FC<{
  icon?: React.ElementType;
  preview?: React.ReactNode;
  label: string;
  hint?: string;
  shortcut?: string;
  active?: boolean;
  onClick: () => void;
}> = ({ icon: Icon, preview, label, hint, shortcut, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs rounded-lg hover:bg-raised/90 transition-colors ${
      active ? 'bg-raised/70 text-ink' : 'text-ink-2'
    }`}
  >
    {Icon && <Icon className="w-4 h-4 shrink-0 text-ink" />}
    <span className="flex-1 min-w-0">
      <span className="flex items-center justify-between gap-2">
        <span className="text-ink font-medium">{label}</span>
        {shortcut && <span className="text-[10px] text-ink-3 font-mono">{shortcut}</span>}
      </span>
      {hint && <span className="block text-[11px] text-ink-3 mt-0.5">{hint}</span>}
      {preview}
    </span>
    {active && <Check className="w-3.5 h-3.5 text-accent shrink-0" />}
  </button>
);

/** Crisp SVG preview of each pen nib style inside the pen popover. */
function PenPreview({ type, color }: { type: PenType; color: string }) {
  return (
    <svg viewBox="0 0 96 14" className="w-24 h-3.5 mt-1 overflow-visible">
      {type === 'fountain' ? (
        <path
          d="M 2 9 C 22 2, 38 12, 60 6 C 74 2, 84 9, 94 6"
          fill="none"
          stroke={color}
          strokeWidth={3.2}
          strokeLinecap="butt"
          opacity={0.95}
        />
      ) : type === 'marker' ? (
        <path
          d="M 2 7 C 24 4, 44 10, 68 6 C 80 4, 88 8, 94 7"
          fill="none"
          stroke={color}
          strokeWidth={4.5}
          strokeLinecap="square"
          opacity={0.78}
        />
      ) : type === 'pencil' ? (
        <>
          <path d="M 2 8 C 22 3, 44 11, 68 6 C 80 3, 88 9, 94 7" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" opacity={0.55} />
          <path d="M 2 7.5 C 22 3.6, 44 10.4, 68 6.5 C 80 3.7, 88 8.3, 94 7.3" fill="none" stroke={color} strokeWidth={1.1} strokeLinecap="round" opacity={0.35} />
        </>
      ) : type === 'dashed' ? (
        <path
          d="M 2 7 C 24 3, 44 11, 68 6 C 80 4, 88 8, 94 7"
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeDasharray="6 4"
        />
      ) : (
        <path
          d="M 2 8 C 22 3, 44 11, 68 6 C 80 3, 88 9, 94 7"
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

// ======================================================================
// Top bar: document, view and file actions
// ======================================================================

interface TopBarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  documentTitle: string | null;
  isDirty?: boolean;
  hasDocument: boolean;
  /** PDF-only actions (fit, flatten, PNG) are hidden for text documents. */
  isPdf: boolean;
  isSaving: boolean;
  onOpenFile: () => void;
  onSaveFile: () => void;
  onSaveAsFile: () => void;
  onExportFlattened: () => void;
  onExportPageImage: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSetZoom: (zoom: number) => void;
  onFitWidth: () => void;
  onFitPage: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  isSidebarOpen,
  onToggleSidebar,
  documentTitle,
  isDirty,
  hasDocument,
  isPdf,
  isSaving,
  onOpenFile,
  onSaveFile,
  onSaveAsFile,
  onExportFlattened,
  onExportPageImage,
  zoom,
  onZoomIn,
  onZoomOut,
  onSetZoom,
  onFitWidth,
  onFitPage,
}) => {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showZoomMenu, setShowZoomMenu] = useState(false);
  const exportRef = useClickOutside(showExportMenu, () => setShowExportMenu(false));
  const zoomRef = useClickOutside(showZoomMenu, () => setShowZoomMenu(false));

  return (
    <header className="h-12 bg-surface/95 backdrop-blur-md border-b border-line flex items-center gap-2 px-3 shrink-0 z-30 select-none">
      {/* Left: navigation & identity */}
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        <IconButton onClick={onToggleSidebar} active={isSidebarOpen} title="Toggle sidebar (Ctrl+B)">
          <PanelLeft className="w-4 h-4" />
        </IconButton>
        <div className="flex items-center gap-2 pl-1 pr-0.5 text-ink">
          <Logo size={22} />
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`text-[13px] font-medium truncate ${documentTitle ? 'text-ink' : 'text-ink-3 font-normal'}`}
            title={documentTitle ?? undefined}
          >
            {documentTitle || 'ZenPDF'}
          </span>
          {isDirty && (
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-accent/10 text-accent text-[10px] font-medium shrink-0"
              title="Unsaved changes"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              Edited
            </span>
          )}
        </div>
      </div>

      {/* Right: view & file */}
      <div className="flex items-center gap-1 shrink-0">
        {hasDocument && (
          <>
            <IconButton onClick={onZoomOut} title="Zoom out (Ctrl −)">
              <ZoomOutIcon className="w-3.5 h-3.5" />
            </IconButton>
            <div className="relative" ref={zoomRef}>
              <button
                onClick={() => setShowZoomMenu((v) => !v)}
                className="h-8 px-2 rounded-lg text-[12px] font-medium tabular-nums text-ink-2 hover:text-ink hover:bg-raised/80 inline-flex items-center gap-1 transition-colors"
                title="Zoom presets (Ctrl+0 for 100%)"
              >
                <span>{Math.round(zoom * 100)}%</span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>
              {showZoomMenu && (
                <Popover align="center" className="w-40 p-1">
                  {ZOOM_PRESETS.map((preset) => (
                    <MenuItem
                      key={preset}
                      label={`${Math.round(preset * 100)}%`}
                      shortcut={preset === 1 ? 'Ctrl+0' : undefined}
                      active={Math.abs(zoom - preset) < 0.01}
                      onClick={() => {
                        onSetZoom(preset);
                        setShowZoomMenu(false);
                      }}
                    />
                  ))}
                  {isPdf && (
                    <>
                      <div className="h-px bg-line my-1" />
                      <MenuItem
                        icon={MoveHorizontal}
                        label="Fit width"
                        onClick={() => {
                          onFitWidth();
                          setShowZoomMenu(false);
                        }}
                      />
                      <MenuItem
                        icon={Maximize}
                        label="Fit page"
                        onClick={() => {
                          onFitPage();
                          setShowZoomMenu(false);
                        }}
                      />
                    </>
                  )}
                </Popover>
              )}
            </div>
            <IconButton onClick={onZoomIn} title="Zoom in (Ctrl +, or Ctrl + wheel)">
              <ZoomInIcon className="w-3.5 h-3.5" />
            </IconButton>
            {isPdf && (
              <>
                <IconButton onClick={onFitWidth} title="Fit width">
                  <MoveHorizontal className="w-4 h-4" />
                </IconButton>
                <IconButton onClick={onFitPage} title="Fit whole page">
                  <Maximize className="w-3.5 h-3.5" />
                </IconButton>
              </>
            )}
            <Divider />
          </>
        )}

        <IconButton onClick={onOpenFile} title="Open PDF, text or Markdown (Ctrl+O)">
          <FolderOpen className="w-4 h-4" />
        </IconButton>
        <IconButton
          onClick={onSaveFile}
          disabled={!hasDocument || isSaving}
          title={isPdf ? 'Save — annotations stay editable (Ctrl+S)' : 'Save (Ctrl+S)'}
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isDirty && !isSaving && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent" />}
        </IconButton>

        <div className="relative" ref={exportRef}>
          <button
            onClick={() => setShowExportMenu((v) => !v)}
            disabled={!hasDocument}
            className="ml-1 h-8 px-3 inline-flex items-center gap-1.5 rounded-lg bg-ink text-on-ink text-[12px] font-medium hover:opacity-88 active:scale-[0.98] transition-all disabled:opacity-30 disabled:pointer-events-none shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
            title="Export"
          >
            <span>Export</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-70" />
          </button>
          {showExportMenu && (
            <Popover align="right" className="w-64 p-1">
              <MenuItem
                icon={Save}
                label="Save as…"
                hint={isPdf ? 'Annotations stay editable · Ctrl+Shift+S' : 'Ctrl+Shift+S'}
                onClick={() => {
                  setShowExportMenu(false);
                  onSaveAsFile();
                }}
              />
              {isPdf && (
                <>
                  <MenuItem
                    icon={FileDown}
                    label="Export flattened copy…"
                    hint="Separate file with annotations merged into pages"
                    onClick={() => {
                      setShowExportMenu(false);
                      onExportFlattened();
                    }}
                  />
                  <div className="h-px bg-line my-1" />
                  <MenuItem
                    icon={ImageIcon}
                    label="Current page as PNG"
                    hint="Includes annotations"
                    onClick={() => {
                      setShowExportMenu(false);
                      onExportPageImage();
                    }}
                  />
                </>
              )}
            </Popover>
          )}
        </div>
      </div>
    </header>
  );
};

// ======================================================================
// Tool dock: Notability / GoodNotes style floating dock
// ======================================================================

interface ToolDockProps {
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  activeColor: string;
  onSelectColor: (color: string) => void;
  penColor: string;
  highlighterColor: string;
  strokeWidth: number;
  onSelectStrokeWidth: (width: number) => void;
  penType: PenType;
  onSelectPenType: (type: PenType) => void;
  measureUnit: MeasureUnit;
  onSelectMeasureUnit: (unit: MeasureUnit) => void;
  selectedAnnotation: Annotation | null;
  onUpdateSelectedStyle: (patch: { color?: string; width?: number }) => void;
  isCitationPanelOpen: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

export const ToolDock: React.FC<ToolDockProps> = ({
  activeTool,
  onSelectTool,
  activeColor,
  onSelectColor,
  penColor,
  highlighterColor,
  strokeWidth,
  onSelectStrokeWidth,
  penType,
  onSelectPenType,
  measureUnit,
  onSelectMeasureUnit,
  selectedAnnotation,
  onUpdateSelectedStyle,
  isCitationPanelOpen,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}) => {
  const [showShapeMenu, setShowShapeMenu] = useState(false);
  const [showPenMenu, setShowPenMenu] = useState(false);
  const [showColorMenu, setShowColorMenu] = useState(false);
  const [showSizeMenu, setShowSizeMenu] = useState(false);
  const shapeRef = useClickOutside(showShapeMenu, () => setShowShapeMenu(false));
  const penRef = useClickOutside(showPenMenu, () => setShowPenMenu(false));
  const colorRef = useClickOutside(showColorMenu, () => setShowColorMenu(false));
  const sizeRef = useClickOutside(showSizeMenu, () => setShowSizeMenu(false));
  const [lastShape, setLastShape] = useState<ToolType>('rect');

  const activeShape = SHAPES.find((s) => s.tool === activeTool);
  useEffect(() => {
    if (activeShape) setLastShape(activeShape.tool);
  }, [activeShape]);
  const ShapeIcon = (activeShape ?? SHAPES.find((s) => s.tool === lastShape))?.icon ?? Square;
  const PenIcon = PEN_ICONS[penType];

  // When an annotation is selected with Select, expose its color & thickness in the dock
  const editingSelection = activeTool === 'select' && !!selectedAnnotation;
  const effectiveTool: ToolType = editingSelection ? selectedAnnotation.type : activeTool;
  const effectiveColor = editingSelection ? annotationColor(selectedAnnotation) : activeColor;
  const effectiveWidth = editingSelection ? (annotationWidth(selectedAnnotation) ?? strokeWidth) : strokeWidth;

  const showColor = editingSelection || toolSupportsColor(activeTool);
  const widthSpec = WIDTH_SPECS[effectiveTool];
  const quickColors = quickColorsForTool(effectiveTool);

  const applyColor = (hex: string) => {
    if (editingSelection) onUpdateSelectedStyle({ color: hex });
    else onSelectColor(hex);
  };

  const applyWidth = (w: number) => {
    if (editingSelection) onUpdateSelectedStyle({ width: w });
    else onSelectStrokeWidth(w);
  };

  /** Tool button with an optional menu chevron and optional colored ink bar. */
  const splitButton = (
    active: boolean,
    Icon: React.ElementType,
    title: string,
    onMain: () => void,
    onMenu: () => void,
    indicatorColor?: string
  ) => (
    <div
      className={`flex items-center rounded-lg transition-all duration-150 ${
        active ? 'bg-raised ring-1 ring-line shadow-[0_1px_2px_rgba(0,0,0,0.06)]' : 'hover:bg-raised/60'
      }`}
    >
      <button
        onClick={onMain}
        title={title}
        className={`relative h-8 w-8 inline-flex items-center justify-center rounded-lg transition-colors active:scale-[0.96] ${
          active ? 'text-ink' : 'text-ink-2 hover:text-ink'
        }`}
      >
        <Icon className="w-4 h-4" />
        {indicatorColor && (
          <span
            className="absolute bottom-1 left-2 right-2 h-[2px] rounded-full ring-1 ring-black/10"
            style={{ backgroundColor: indicatorColor }}
          />
        )}
      </button>
      <button
        onClick={onMenu}
        title="Tool options"
        className="h-8 w-4 -ml-1 inline-flex items-center justify-center rounded-r-lg text-ink-3 hover:text-ink transition-colors"
      >
        <ChevronDown className="w-3 h-3" />
      </button>
    </div>
  );

  /** Visual diameter (px) for size preset dots, scaled smoothly per tool range. */
  const dotSizeFor = (val: number) => {
    if (!widthSpec) return 6;
    const t = (val - widthSpec.min) / Math.max(1, widthSpec.max - widthSpec.min);
    return Math.round(4 + t * 10);
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-0.5 px-2 py-1.5 bg-surface/92 backdrop-blur-xl border border-line rounded-2xl shadow-[0_10px_30px_-14px_rgba(0,0,0,0.35),0_1px_3px_rgba(0,0,0,0.06)] ring-1 ring-white/40 dark:ring-white/5 select-none">
      {/* Navigation & Selection */}
      <IconButton
        active={activeTool === 'select'}
        onClick={() => onSelectTool('select')}
        title="Select, move & resize (V) — double-click text to edit"
      >
        <MousePointer2 className="w-4 h-4" />
      </IconButton>
      <IconButton
        active={activeTool === 'pan'}
        onClick={() => onSelectTool('pan')}
        title="Hand / Pan (or hold Space while dragging)"
      >
        <Hand className="w-4 h-4" />
      </IconButton>

      <Divider />

      {/* Writing & Markup Tools */}
      <div className="relative" ref={penRef}>
        {splitButton(
          activeTool === 'pen',
          PenIcon,
          `${PEN_TYPES.find((p) => p.type === penType)?.label} pen (P) — click again for styles · hold still to straighten`,
          () => {
            if (activeTool === 'pen') setShowPenMenu((v) => !v);
            else onSelectTool('pen');
          },
          () => setShowPenMenu((v) => !v),
          penColor
        )}
        {showPenMenu && (
          <Popover className="w-60 p-1.5">
            <div className="px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-ink-3">Pen Style</div>
            {PEN_TYPES.map(({ type, label, hint }) => (
              <MenuItem
                key={type}
                icon={PEN_ICONS[type]}
                label={label}
                hint={hint}
                preview={<PenPreview type={type} color={penColor} />}
                active={penType === type}
                onClick={() => {
                  onSelectPenType(type);
                  onSelectTool('pen');
                  setShowPenMenu(false);
                }}
              />
            ))}
          </Popover>
        )}
      </div>

      <IconButton
        active={activeTool === 'highlighter'}
        onClick={() => onSelectTool('highlighter')}
        title="Highlighter (H) — hold still to straighten"
      >
        <Highlighter className="w-4 h-4" />
        <span
          className="absolute bottom-1 left-2 right-2 h-[2.5px] rounded-full opacity-80"
          style={{ backgroundColor: highlighterColor }}
        />
      </IconButton>

      <IconButton active={activeTool === 'text'} onClick={() => onSelectTool('text')} title="Text note (T)">
        <Type className="w-4 h-4" />
      </IconButton>

      <div className="relative" ref={shapeRef}>
        {splitButton(
          !!activeShape,
          ShapeIcon,
          `${(activeShape ?? SHAPES.find((s) => s.tool === lastShape))?.label} — Shift constrains`,
          () => {
            if (activeShape) setShowShapeMenu((v) => !v);
            else onSelectTool(lastShape);
          },
          () => setShowShapeMenu((v) => !v)
        )}
        {showShapeMenu && (
          <Popover className="w-max p-1.5 flex gap-1">
            {SHAPES.map(({ tool, icon: Icon, label, key }) => (
              <IconButton
                key={tool}
                active={activeTool === tool}
                onClick={() => {
                  onSelectTool(tool);
                  setShowShapeMenu(false);
                }}
                title={`${label} (${key})`}
              >
                <Icon className="w-4 h-4" />
              </IconButton>
            ))}
          </Popover>
        )}
      </div>

      <IconButton active={activeTool === 'measure'} onClick={() => onSelectTool('measure')} title="Ruler (M) — Shift snaps to 45°">
        <Ruler className="w-4 h-4" />
      </IconButton>
      <IconButton
        active={activeTool === 'cite' || isCitationPanelOpen}
        onClick={() => onSelectTool('cite')}
        title="Citation (C) — mark a paragraph to add a footnote"
      >
        <BookMarked className="w-4 h-4" />
      </IconButton>
      <IconButton
        active={activeTool === 'eraser'}
        tone="accent"
        onClick={() => onSelectTool('eraser')}
        title="Eraser (E) — click or drag across annotations"
      >
        <Eraser className="w-4 h-4" />
      </IconButton>

      {/* Preset Colors & Brush Sizes (Notability / GoodNotes Style) */}
      {(showColor || widthSpec || effectiveTool === 'measure') && <Divider />}

      {showColor && (
        <div className="flex items-center gap-1.5 px-1" ref={colorRef}>
          {quickColors.map(({ hex, name }) => {
            const selected = effectiveColor.toLowerCase() === hex;
            return (
              <button
                key={hex}
                onClick={() => applyColor(hex)}
                title={`${name} (${hex})`}
                aria-pressed={selected}
                className={`w-4 h-4 rounded-full shrink-0 transition-transform duration-150 hover:scale-115 active:scale-95 ${
                  selected
                    ? 'ring-[1.5px] ring-ink ring-offset-2 ring-offset-surface scale-105'
                    : 'ring-1 ring-black/15 dark:ring-white/15'
                }`}
                style={{ backgroundColor: hex }}
              />
            );
          })}
          <div className="relative">
            <button
              onClick={() => setShowColorMenu((v) => !v)}
              className={`h-7 w-7 inline-flex items-center justify-center rounded-lg hover:bg-raised transition-colors ${
                !quickColors.some((q) => q.hex === effectiveColor.toLowerCase()) ? 'bg-raised ring-1 ring-line' : ''
              }`}
              title="All colors & custom picker"
            >
              {quickColors.some((q) => q.hex === effectiveColor.toLowerCase()) ? (
                <Plus className="w-3.5 h-3.5 text-ink-2" />
              ) : (
                <span
                  className="w-4 h-4 rounded-full ring-1 ring-ink ring-offset-1 ring-offset-surface"
                  style={{ backgroundColor: effectiveColor }}
                />
              )}
            </button>
            {showColorMenu && (
              <Popover align="center" className="w-max p-3">
                <div className="text-[10px] font-medium uppercase tracking-wider text-ink-3 mb-2">Ink Palette</div>
                <div className="grid grid-cols-[repeat(5,1.35rem)] gap-2.5">
                  {PRESET_COLORS.map(({ hex, name }) => {
                    const selected = effectiveColor.toLowerCase() === hex;
                    return (
                      <button
                        key={hex}
                        onClick={() => {
                          applyColor(hex);
                          setShowColorMenu(false);
                        }}
                        className={`w-[22px] h-[22px] shrink-0 rounded-full transition-transform hover:scale-110 ${
                          selected ? 'ring-[1.5px] ring-ink ring-offset-2 ring-offset-surface' : 'ring-1 ring-line'
                        }`}
                        style={{ backgroundColor: hex }}
                        title={name}
                        aria-pressed={selected}
                      />
                    );
                  })}
                  <label
                    className={`w-[22px] h-[22px] shrink-0 rounded-full flex items-center justify-center cursor-pointer relative overflow-hidden ${
                      PRESET_COLORS.some((c) => c.hex === effectiveColor.toLowerCase())
                        ? 'border border-dashed border-ink-3 hover:border-ink'
                        : 'ring-[1.5px] ring-ink ring-offset-2 ring-offset-surface'
                    }`}
                    style={
                      PRESET_COLORS.some((c) => c.hex === effectiveColor.toLowerCase())
                        ? undefined
                        : { backgroundColor: effectiveColor }
                    }
                    title="Custom color"
                  >
                    <Plus className="w-3 h-3 text-ink-3" />
                    <input
                      type="color"
                      value={effectiveColor}
                      onChange={(e) => applyColor(e.target.value)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </label>
                </div>
              </Popover>
            )}
          </div>
        </div>
      )}

      {widthSpec && (
        <div className="flex items-center gap-0.5 pl-0.5" ref={sizeRef}>
          {/* Quick visual brush/font size presets */}
          {widthSpec.presets.map((preset) => {
            const active = Math.abs(effectiveWidth - preset) < 0.01;
            const d = dotSizeFor(preset);
            return (
              <button
                key={preset}
                onClick={() => applyWidth(preset)}
                title={`${widthSpec.label}: ${preset} ${widthSpec.unit}`}
                aria-pressed={active}
                className={`h-7 min-w-7 px-1 inline-flex items-center justify-center rounded-lg transition-all duration-150 ${
                  active ? 'bg-raised text-ink ring-1 ring-line shadow-[0_1px_2px_rgba(0,0,0,0.05)]' : 'text-ink-2 hover:bg-raised/70 hover:text-ink'
                }`}
              >
                {effectiveTool === 'text' ? (
                  <span className="text-[11px] font-medium tabular-nums">{preset}</span>
                ) : effectiveTool === 'highlighter' ? (
                  <span
                    className="rounded-sm rotate-[-20deg] transition-colors"
                    style={{
                      width: Math.max(4, Math.round(d * 0.65)),
                      height: Math.max(10, d + 4),
                      backgroundColor: active ? effectiveColor : 'currentColor',
                      opacity: active ? 0.85 : 0.65,
                    }}
                  />
                ) : (
                  <span
                    className="rounded-full transition-colors"
                    style={{
                      width: d,
                      height: d,
                      backgroundColor: active ? (effectiveColor === '#ffffff' ? 'var(--ink)' : effectiveColor) : 'currentColor',
                    }}
                  />
                )}
              </button>
            );
          })}

          {/* Fine-tune thickness popover */}
          <div className="relative">
            <button
              onClick={() => setShowSizeMenu((v) => !v)}
              className="h-7 px-1.5 ml-0.5 inline-flex items-center gap-0.5 rounded-lg text-[11px] font-medium tabular-nums text-ink-2 hover:text-ink hover:bg-raised/80 transition-colors"
              title={`Adjust ${widthSpec.label.toLowerCase()} (${widthSpec.min}–${widthSpec.max} ${widthSpec.unit})`}
            >
              <span>
                {effectiveWidth}
                {widthSpec.unit}
              </span>
              <ChevronDown className="w-2.5 h-2.5 opacity-60" />
            </button>
            {showSizeMenu && (
              <Popover align="center" className="w-56 p-3">
                <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-wider text-ink-3 mb-2">
                  <span>{widthSpec.label}</span>
                  <span className="tabular-nums text-ink">
                    {effectiveWidth} {widthSpec.unit}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    type="range"
                    min={widthSpec.min}
                    max={widthSpec.max}
                    step={widthSpec.step}
                    value={Math.min(widthSpec.max, Math.max(widthSpec.min, effectiveWidth))}
                    onChange={(e) => applyWidth(Number(e.target.value))}
                    className="zen-range flex-1 cursor-pointer"
                    aria-label={widthSpec.label}
                  />
                  <input
                    type="number"
                    min={widthSpec.min}
                    max={widthSpec.max}
                    step={widthSpec.step}
                    value={effectiveWidth}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (!Number.isNaN(v)) applyWidth(Math.min(widthSpec.max, Math.max(widthSpec.min, v)));
                    }}
                    className="w-12 h-7 px-1.5 bg-raised border border-line rounded-md text-[12px] text-ink tabular-nums text-right focus:outline-none focus:border-ink-3 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                    aria-label={`${widthSpec.label} value`}
                  />
                </div>
              </Popover>
            )}
          </div>
        </div>
      )}

      {effectiveTool === 'measure' && (
        <div className="flex items-center bg-raised/70 rounded-lg p-0.5 ml-0.5 border border-line/60">
          {MEASURE_UNITS.map((u) => (
            <button
              key={u}
              onClick={() => onSelectMeasureUnit(u)}
              className={`h-6 px-1.5 rounded-md text-[11px] font-medium transition-colors ${
                measureUnit === u ? 'bg-surface text-ink shadow-xs' : 'text-ink-3 hover:text-ink'
              }`}
              title={`Measure in ${u}`}
            >
              {u}
            </button>
          ))}
        </div>
      )}

      <Divider />

      {/* Undo / Redo */}
      <IconButton onClick={onUndo} disabled={!canUndo} title="Undo (Ctrl+Z)">
        <Undo2 className="w-4 h-4" />
      </IconButton>
      <IconButton onClick={onRedo} disabled={!canRedo} title="Redo (Ctrl+Y)">
        <Redo2 className="w-4 h-4" />
      </IconButton>
    </div>
  );
};
