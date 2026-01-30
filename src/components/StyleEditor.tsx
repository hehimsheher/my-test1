import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { STYLE_PRESETS, FONT_FAMILIES, FONT_WEIGHTS, ALIGNMENTS } from '../modules/StylePresets';
import type { StylePreset } from '../types';
import './StyleEditor.css';

export function StyleEditor() {
  const { state, dispatch } = useAppContext();
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const handleStyleChange = (updates: Partial<typeof state.caption.style>) => {
    dispatch({ type: 'SET_CAPTION_STYLE', payload: updates });
  };

  const handlePresetSelect = (preset: StylePreset) => {
    handleStyleChange(STYLE_PRESETS[preset]);
  };

  const bgType = state.caption.style.backgroundColor.type;

  return (
    <div className="style-editor">
      <h3>样式设置</h3>

      {/* 预设主题 */}
      <div className="style-section">
        <label className="style-label">预设主题</label>
        <div className="preset-buttons">
          <button
            onClick={() => handlePresetSelect('minimal')}
            className="preset-btn preset-minimal"
          >
            简约
          </button>
          <button
            onClick={() => handlePresetSelect('bold')}
            className="preset-btn preset-bold"
          >
            粗体
          </button>
          <button
            onClick={() => handlePresetSelect('elegant')}
            className="preset-btn preset-elegant"
          >
            优雅
          </button>
          <button
            onClick={() => handlePresetSelect('gradient')}
            className="preset-btn preset-gradient"
          >
            渐变
          </button>
        </div>
      </div>

      {/* 字体设置 */}
      <div className="style-section">
        <label className="style-label">字体</label>
        <div className="control-row">
          <select
            value={state.caption.style.font.family}
            onChange={(e) => handleStyleChange({ font: { ...state.caption.style.font, family: e.target.value } })}
            className="control-select"
          >
            {FONT_FAMILIES.map(f => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
          <input
            type="number"
            value={state.caption.style.font.size}
            onChange={(e) => handleStyleChange({ font: { ...state.caption.style.font, size: Number(e.target.value) } })}
            className="control-number"
            min="12"
            max="72"
          />
          <span className="control-unit">px</span>
          <select
            value={state.caption.style.font.weight}
            onChange={(e) => handleStyleChange({ font: { ...state.caption.style.font, weight: Number(e.target.value) } })}
            className="control-select"
          >
            {FONT_WEIGHTS.map(w => (
              <option key={w.value} value={w.value}>{w.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 颜色设置 */}
      <div className="style-section">
        <label className="style-label">颜色</label>
        <div className="control-row">
          <div className="color-control">
            <span>文字</span>
            <input
              type="color"
              value={state.caption.style.color}
              onChange={(e) => handleStyleChange({ color: e.target.value })}
              className="color-input"
            />
          </div>
          {bgType !== 'transparent' && (
            <div className="color-control">
              <span>背景</span>
              <input
                type="color"
                value={bgType === 'solid' ? state.caption.style.backgroundColor.value : '#1a1a1a'}
                onChange={(e) => handleStyleChange({
                  backgroundColor: { type: 'solid', value: e.target.value }
                })}
                className="color-input"
              />
            </div>
          )}
          <select
            value={bgType}
            onChange={(e) => handleStyleChange({
              backgroundColor: {
                type: e.target.value as 'solid' | 'gradient' | 'transparent',
                value: e.target.value === 'solid' ? '#1a1a1a' :
                       e.target.value === 'gradient' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' :
                       'transparent'
              }
            })}
            className="control-select small"
          >
            <option value="solid">纯色</option>
            <option value="gradient">渐变</option>
            <option value="transparent">透明</option>
          </select>
        </div>
      </div>

      {/* 对齐方式 */}
      <div className="style-section">
        <label className="style-label">对齐</label>
        <div className="alignment-buttons">
          {ALIGNMENTS.map(align => (
            <button
              key={align.value}
              onClick={() => handleStyleChange({ alignment: align.value as any })}
              className={`align-btn ${state.caption.style.alignment === align.value ? 'active' : ''}`}
            >
              {align.label}
            </button>
          ))}
        </div>
      </div>

      {/* 高级选项 */}
      <div className="style-section">
        <button
          className="advanced-toggle"
          onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
        >
          {isAdvancedOpen ? '▼' : '▶'} 高级选项
        </button>

        {isAdvancedOpen && (
          <div className="advanced-controls">
            {/* 阴影 */}
            <div className="control-group">
              <label className="control-label">
                <input
                  type="checkbox"
                  checked={state.caption.style.shadow.enabled}
                  onChange={(e) => handleStyleChange({
                    shadow: { ...state.caption.style.shadow, enabled: e.target.checked }
                  })}
                />
                文字阴影
              </label>
              {state.caption.style.shadow.enabled && (
                <div className="control-row">
                  <input
                    type="color"
                    value={state.caption.style.shadow.color}
                    onChange={(e) => handleStyleChange({
                      shadow: { ...state.caption.style.shadow, color: e.target.value }
                    })}
                    className="color-input small"
                  />
                  <input
                    type="range"
                    value={state.caption.style.shadow.blur}
                    onChange={(e) => handleStyleChange({
                      shadow: { ...state.caption.style.shadow, blur: Number(e.target.value) }
                    })}
                    min="0"
                    max="20"
                    className="control-slider"
                  />
                  <span className="control-unit">模糊</span>
                </div>
              )}
            </div>

            {/* 内边距 */}
            <div className="control-group">
              <label className="control-label">内边距</label>
              <div className="control-row">
                <input
                  type="number"
                  value={state.caption.style.padding.top}
                  onChange={(e) => handleStyleChange({
                    padding: {
                      ...state.caption.style.padding,
                      top: Number(e.target.value),
                      bottom: Number(e.target.value)
                    }
                  })}
                  className="control-number small"
                  min="0"
                  max="64"
                />
                <span className="control-unit">上下</span>
                <input
                  type="number"
                  value={state.caption.style.padding.left}
                  onChange={(e) => handleStyleChange({
                    padding: {
                      ...state.caption.style.padding,
                      left: Number(e.target.value),
                      right: Number(e.target.value)
                    }
                  })}
                  className="control-number small"
                  min="0"
                  max="64"
                />
                <span className="control-unit">左右</span>
              </div>
            </div>

            {/* 行间距 */}
            <div className="control-group">
              <label className="control-label">行间距</label>
              <div className="control-row">
                <input
                  type="range"
                  value={state.caption.style.spacing.lineHeight}
                  onChange={(e) => handleStyleChange({
                    spacing: { ...state.caption.style.spacing, lineHeight: Number(e.target.value) }
                  })}
                  min="1"
                  max="3"
                  step="0.1"
                  className="control-slider"
                />
                <span className="control-unit">{state.caption.style.spacing.lineHeight.toFixed(1)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
