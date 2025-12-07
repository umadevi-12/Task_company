import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Toaster } from 'react-hot-toast';

// Components
import Layout from './components/Layout';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import CreateGroup from './components/CreateGroup';
import GroupDetails from './components/GroupDetails';
import CreateExpense from './components/CreateExpense';
import DebtSimplification from './components/DebtSimplification';
import Settlement from './components/Settlement';

// Protected Route
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('firebaseToken');
  return token ? children : <Navigate to="/login" />;
};

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Toaster position="top-right" />
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="groups/create" element={<CreateGroup />} />
            <Route path="groups/:groupId" element={<GroupDetails />} />
            <Route path="expenses/create" element={<CreateExpense />} />
            <Route path="expenses/create/:groupId" element={<CreateExpense />} />
            <Route path="debts" element={<DebtSimplification />} />
            <Route path="settlements" element={<Settlement />} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;