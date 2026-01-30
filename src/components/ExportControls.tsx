import { useCallback, useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { ExportService } from '../modules/ExportService';
import { CaptionRenderer } from '../modules/CaptionRenderer';
import { ImageProcessor } from '../modules/ImageProcessor';
import type { ExportHistory } from '../types';
import './ExportControls.css';

export function ExportControls() {
  const { state, dispatch } = useAppContext();
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);
  const [history, setHistory] = useState<ExportHistory[]>([]);

  // 加载图片元素用于导出
  useEffect(() => {
    if (!state.image.url) {
      setImageElement(null);
      return;
    }

    let cancelled = false;

    ImageProcessor.loadImageFromUrl(state.image.url)
      .then(img => {
        if (!cancelled) {
          setImageElement(img);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [state.image.url]);

  // 加载历史记录
  useEffect(() => {
    const loaded = ExportService.loadHistory();
    setHistory(loaded);
  }, []);

  // 导出处理
  const handleExport = useCallback(async () => {
    if (!imageElement || state.export.isExporting) {
      return;
    }

    dispatch({ type: 'SET_EXPORTING', payload: true });

    try {
      // 创建临时 canvas 用于渲染
      const canvas = document.createElement('canvas');
      const renderer = new CaptionRenderer(canvas);
      renderer.render(imageElement, state.caption.text, state.caption.style);

      // 导出
      const dataUrl = ExportService.export(canvas, state.export.config);

      // 添加到历史记录
      const historyItem = ExportService.createHistoryItem(dataUrl, state.export.config);
      const newHistory = [historyItem, ...history].slice(0, 10);
      setHistory(newHistory);
      ExportService.saveHistory(newHistory);

      dispatch({ type: 'ADD_EXPORT_HISTORY', payload: historyItem });
    } catch (err) {
      console.error('Export failed:', err);
      alert('导出失败，请重试');
    } finally {
      dispatch({ type: 'SET_EXPORTING', payload: false });
    }
  }, [imageElement, state.caption.text, state.caption.style, state.export.config, state.export.isExporting, history, dispatch]);

  const isReadyToExport = state.image.url && state.caption.text.trim().length > 0;

  return (
    <div className="export-controls">
      <h3>导出设置</h3>

      {/* 格式选择 */}
      <div className="export-section">
        <label className="export-label">格式</label>
        <div className="format-buttons">
          <button
            onClick={() => dispatch({ type: 'SET_EXPORT_FORMAT', payload: 'png' })}
            className={`format-btn ${state.export.config.format === 'png' ? 'active' : ''}`}
          >
            PNG
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_EXPORT_FORMAT', payload: 'jpeg' })}
            className={`format-btn ${state.export.config.format === 'jpeg' ? 'active' : ''}`}
          >
            JPEG
          </button>
        </div>
      </div>

      {/* JPEG 质量设置 */}
      {state.export.config.format === 'jpeg' && (
        <div className="export-section">
          <label className="export-label">
            质量: {Math.round(state.export.config.quality * 100)}%
          </label>
          <input
            type="range"
            min="0.5"
            max="1"
            step="0.05"
            value={state.export.config.quality}
            onChange={(e) => dispatch({ type: 'SET_EXPORT_QUALITY', payload: Number(e.target.value) })}
            className="quality-slider"
          />
        </div>
      )}

      {/* 尺寸缩放 */}
      <div className="export-section">
        <label className="export-label">尺寸: {Math.round(state.export.config.scale * 100)}%</label>
        <div className="scale-buttons">
          {([0.5, 0.75, 1, 1.5, 2] as const).map(scale => (
            <button
              key={scale}
              onClick={() => dispatch({ type: 'SET_EXPORT_SCALE', payload: scale })}
              className={`scale-btn ${state.export.config.scale === scale ? 'active' : ''}`}
            >
              {scale === 1 ? '原始' : `${scale * 100}%`}
            </button>
          ))}
        </div>
      </div>

      {/* 导出按钮 */}
      <button
        onClick={handleExport}
        disabled={!isReadyToExport || state.export.isExporting}
        className="export-btn"
      >
        {state.export.isExporting ? '导出中...' : '导出图片'}
      </button>

      {/* 导出历史 */}
      {history.length > 0 && (
        <div className="export-history">
          <div className="history-header">
            <span>导出历史</span>
            <button
              onClick={() => {
                setHistory([]);
                ExportService.saveHistory([]);
                dispatch({ type: 'CLEAR_EXPORT_HISTORY' });
              }}
              className="history-clear"
            >
              清空
            </button>
          </div>
          <div className="history-list">
            {history.map(item => (
              <div key={item.id} className="history-item">
                <img src={item.dataUrl} alt="" className="history-thumb" />
                <div className="history-info">
                  <span className="history-filename">{item.filename}</span>
                  <span className="history-time">
                    {new Date(item.timestamp).toLocaleString('zh-CN')}
                  </span>
                </div>
                <button
                  onClick={() => ExportService.redownloadHistory(item)}
                  className="history-download"
                >
                  下载
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
