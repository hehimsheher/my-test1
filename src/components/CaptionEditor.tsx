import { useCallback, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import './CaptionEditor.css';

const MAX_LINE_CHARS = 500;
const MAX_TOTAL_CHARS = 2000;

export function CaptionEditor() {
  const { state, dispatch } = useAppContext();

  // 计算字符统计
  const charStats = useMemo(() => {
    const lines = state.caption.text.split('\n');
    const totalChars = state.caption.text.length;
    const maxLineChars = Math.max(...lines.map(line => line.length), 0);
    const lineCount = lines.length;
    return { totalChars, maxLineChars, lineCount };
  }, [state.caption.text]);

  // 检查是否接近限制
  const isNearLimit = charStats.totalChars > MAX_TOTAL_CHARS * 0.9 ||
                      charStats.maxLineChars > MAX_LINE_CHARS * 0.9;

  const handleTextChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;

    // 检查单行字符限制
    const lines = newText.split('\n');
    const maxLineChars = Math.max(...lines.map(line => line.length), 0);
    if (maxLineChars > MAX_LINE_CHARS) {
      return; // 阻止输入
    }

    // 检查总字符限制
    if (newText.length > MAX_TOTAL_CHARS) {
      return; // 阻止输入
    }

    dispatch({ type: 'SET_CAPTION_TEXT', payload: newText });
  }, [dispatch]);

  const handleClear = useCallback(() => {
    dispatch({ type: 'SET_CAPTION_TEXT', payload: '' });
  }, [dispatch]);

  return (
    <div className="caption-editor">
      <div className="editor-header">
        <h3>字幕文字</h3>
        <div className={`char-stats ${isNearLimit ? 'warning' : ''}`}>
          <span>{charStats.lineCount} 行</span>
          <span>·</span>
          <span>{charStats.totalChars} / {MAX_TOTAL_CHARS}</span>
        </div>
      </div>

      <textarea
        value={state.caption.text}
        onChange={handleTextChange}
        placeholder="在此输入字幕文字...&#10;&#10;支持多行输入，换行符将被保留"
        className="caption-textarea"
        rows={6}
        maxLength={MAX_TOTAL_CHARS}
      />

      <div className="editor-footer">
        {state.caption.text && (
          <button onClick={handleClear} className="btn-clear">
            清空文字
          </button>
        )}
      </div>
    </div>
  );
}
