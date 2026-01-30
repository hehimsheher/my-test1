import { createContext, useContext, useReducer, ReactNode } from 'react';
import type { AppState, AppAction } from '../types';

// 初始状态
const initialState: AppState = {
  image: {
    file: null,
    url: '',
    dimensions: { width: 0, height: 0 },
  },
  caption: {
    text: '',
    style: {
      font: {
        family: 'Inter, system-ui, sans-serif',
        size: 32,
        weight: 400,
      },
      color: '#ffffff',
      backgroundColor: {
        type: 'solid',
        value: '#1a1a1a',
      },
      alignment: 'center',
      shadow: {
        enabled: true,
        color: '#000000',
        blur: 4,
        offsetX: 0,
        offsetY: 2,
      },
      padding: {
        top: 24,
        bottom: 24,
        left: 32,
        right: 32,
      },
      spacing: {
        lineHeight: 1.5,
        letterSpacing: 0,
      },
    },
  },
  preview: {
    isRendering: false,
    scale: 1,
  },
  export: {
    config: {
      format: 'png',
      quality: 0.9,
      scale: 1,
    },
    history: [],
    isExporting: false,
  },
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_IMAGE':
      return {
        ...state,
        image: {
          file: action.payload.file,
          url: action.payload.url,
          dimensions: action.payload.dimensions,
        },
      };

    case 'CLEAR_IMAGE':
      return {
        ...state,
        image: initialState.image,
      };

    case 'SET_CAPTION_TEXT':
      return {
        ...state,
        caption: {
          ...state.caption,
          text: action.payload,
        },
      };

    case 'SET_CAPTION_STYLE':
      return {
        ...state,
        caption: {
          ...state.caption,
          style: {
            ...state.caption.style,
            ...action.payload,
          },
        },
      };

    case 'SET_PREVIEW_RENDERING':
      return {
        ...state,
        preview: {
          ...state.preview,
          isRendering: action.payload,
        },
      };

    case 'SET_PREVIEW_SCALE':
      return {
        ...state,
        preview: {
          ...state.preview,
          scale: action.payload,
        },
      };

    case 'SET_EXPORT_FORMAT':
      return {
        ...state,
        export: {
          ...state.export,
          config: {
            ...state.export.config,
            format: action.payload,
          },
        },
      };

    case 'SET_EXPORT_QUALITY':
      return {
        ...state,
        export: {
          ...state.export,
          config: {
            ...state.export.config,
            quality: action.payload,
          },
        },
      };

    case 'SET_EXPORT_SCALE':
      return {
        ...state,
        export: {
          ...state.export,
          config: {
            ...state.export.config,
            scale: action.payload,
          },
        },
      };

    case 'ADD_EXPORT_HISTORY':
      return {
        ...state,
        export: {
          ...state.export,
          history: [action.payload, ...state.export.history].slice(0, 10),
        },
      };

    case 'CLEAR_EXPORT_HISTORY':
      return {
        ...state,
        export: {
          ...state.export,
          history: [],
        },
      };

    case 'SET_EXPORTING':
      return {
        ...state,
        export: {
          ...state.export,
          isExporting: action.payload,
        },
      };

    default:
      return state;
  }
}

// Context 类型
interface AppContextType {
  state: AppState;
  dispatch: (action: AppAction) => void;
}

// 创建 Context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider 组件
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

// 自定义 Hook
export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
