import { AppProvider } from './context/AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ImageUploader } from './components/ImageUploader';
import { CaptionEditor } from './components/CaptionEditor';
import { StyleEditor } from './components/StyleEditor';
import { CanvasPreview } from './components/CanvasPreview';
import { ExportControls } from './components/ExportControls';
import './App.css';

function AppContent() {
  return (
    <div className="app">
      <Header />

      <main className="app-main">
        <div className="main-container">
          {/* 左侧控制面板 */}
          <div className="control-panel">
            <div className="panel-section">
              <ImageUploader />
            </div>

            <div className="panel-section">
              <CaptionEditor />
            </div>

            <div className="panel-section">
              <StyleEditor />
            </div>

            <div className="panel-section">
              <ExportControls />
            </div>
          </div>

          {/* 右侧预览区域 */}
          <div className="preview-panel">
            <CanvasPreview />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
