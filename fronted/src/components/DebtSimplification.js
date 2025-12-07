import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Chip
} from '@mui/material';
import { balanceAPI, groupAPI } from '../services/api';

const DebtSimplification = () => {
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [simplifiedData, setSimplifiedData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchGroups = useCallback(async () => {
    try {
      const response = await groupAPI.getGroups();
      setGroups(response.data);
    } catch (error) {
      console.error('Error fetching groups:', error);
    }
  }, []);

  const handleSimplify = useCallback(async () => {
    setLoading(true);
    try {
      const response = await balanceAPI.simplifyDebts(selectedGroup);
      setSimplifiedData(response.data);
    } catch (error) {
      console.error('Error simplifying debts:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedGroup]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  useEffect(() => {
    if (selectedGroup) {
      handleSimplify();
    }
  }, [selectedGroup, handleSimplify]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Debt Simplification
      </Typography>
      
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <FormControl fullWidth>
            <InputLabel>Select Group</InputLabel>
            <Select
              value={selectedGroup}
              label="Select Group"
              onChange={(e) => setSelectedGroup(e.target.value)}
            >
              <MenuItem value="">
                <em>Global (All Groups)</em>
              </MenuItem>
              {groups.map(group => (
                <MenuItem key={group._id} value={group._id}>
                  {group.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <Box sx={{ mt: 2 }}>
            <Chip
              label={`${selectedGroup ? 'Group' : 'Global'} Level`}
              color="primary"
              variant="outlined"
            />
          </Box>
        </CardContent>
      </Card>
      
      {loading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress />
        </Box>
      ) : simplifiedData && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Simplified Transactions
            </Typography>
            
            <Typography color="text.secondary" gutterBottom>
              Reduced from {simplifiedData.originalBalances} balances to {simplifiedData.transactionCount} transactions
            </Typography>
            
            {simplifiedData.simplifiedTransactions.length === 0 ? (
              <Typography color="text.secondary" align="center" py={4}>
                No debts to simplify
              </Typography>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>From</TableCell>
                      <TableCell>To</TableCell>
                      <TableCell align="right">Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {simplifiedData.simplifiedTransactions.map((transaction, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Typography fontWeight="medium">
                            User {transaction.fromUser}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography fontWeight="medium">
                            User {transaction.toUser}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="h6" color="error">
                            ${transaction.amount.toFixed(2)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
              <Button
                variant="outlined"
                onClick={() => setSelectedGroup('')}
              >
                View Global
              </Button>
              
              <Button
                variant="contained"
                onClick={handleSimplify}
              >
                Refresh
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default DebtSimplification;