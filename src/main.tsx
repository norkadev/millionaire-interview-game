import React from 'react';
import ReactDOM from 'react-dom/client';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import App from './App';
import './styles.css';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#a78bfa', light: '#c4b5fd', dark: '#7c3aed' },
    secondary: { main: '#d8b4fe', light: '#e9d5ff', dark: '#a855f7' },
    background: { default: '#100a18', paper: '#1c1328' },
  },
  shape: { borderRadius: 16 },
  typography: { fontFamily: 'DM Sans, Inter, system-ui, sans-serif' },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>,
);
