import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Chip,
  Grid
} from '@mui/material';
import { settlementAPI, groupAPI, balanceAPI } from '../services/api';
import { useLocation } from 'react-router-dom';

const Settlement = () => {
  const location = useLocation();
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [toUserId, setToUserId] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [settlements, setSettlements] = useState([]);
  const [balances, setBalances] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchSettlements = useCallback(async () => {
    try {
      const response = await settlementAPI.getSettlementHistory(selectedGroup);
      setSettlements(response.data);
    } catch (error) {
      console.error('Error fetching settlements:', error);
    }
  }, [selectedGroup]);

  const fetchBalances = useCallback(async () => {
    try {
      const response = await balanceAPI.getGroupBalances(selectedGroup);
      setBalances(response.data);
    } catch (error) {
      console.error('Error fetching balances:', error);
    }
  }, [selectedGroup]);

  const fetchData = useCallback(async () => {
    try {
      const groupsRes = await groupAPI.getGroups();
      setGroups(groupsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }, []);

  useEffect(() => {
    if (location.state?.balance) {
      const { balance } = location.state;
      setToUserId(balance.fromUser.userId === localStorage.getItem('uid') ? 
        balance.toUser.userId : balance.fromUser.userId);
      setAmount(balance.amount.toString());
    }
    fetchData();
  }, [location, fetchData]);

  useEffect(() => {
    if (selectedGroup) {
      fetchSettlements();
      fetchBalances();
    }
  }, [selectedGroup, fetchSettlements, fetchBalances]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      await settlementAPI.createSettlement({
        toUserId,
        amount: parseFloat(amount),
        groupId: selectedGroup || null,
        note
      });
      
      setSuccess('Settlement recorded successfully!');
      setToUserId('');
      setAmount('');
      setNote('');
      
      fetchSettlements();
      fetchBalances();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to record settlement');
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Settlements
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Record Settlement
              </Typography>
              
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              
              {success && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  {success}
                </Alert>
              )}
              
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Group (Optional)</InputLabel>
                <Select
                  value={selectedGroup}
                  label="Group (Optional)"
                  onChange={(e) => setSelectedGroup(e.target.value)}
                >
                  <MenuItem value="">
                    <em>Personal (No Group)</em>
                  </MenuItem>
                  {groups.map(group => (
                    <MenuItem key={group._id} value={group._id}>
                      {group.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <form onSubmit={handleSubmit}>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  label="To User ID"
                  value={toUserId}
                  onChange={(e) => setToUserId(e.target.value)}
                />
                
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  label="Amount"
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                
                <TextField
                  margin="normal"
                  fullWidth
                  label="Note"
                  multiline
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  sx={{ mt: 3 }}
                >
                  Record Settlement
                </Button>
              </form>
            </CardContent>
          </Card>
          
          {/* Current Balances */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Current Balances
              </Typography>
              
              {balances.length === 0 ? (
                <Typography color="text.secondary" align="center" py={2}>
                  No outstanding balances
                </Typography>
              ) : (
                <Box>
                  {balances.map((balance, index) => (
                    <Chip
                      key={index}
                      label={`${balance.fromUser.name} → ${balance.toUser.name}: $${balance.amount.toFixed(2)}`}
                      color="warning"
                      variant="outlined"
                      sx={{ m: 0.5 }}
                    />
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Settlement History
              </Typography>
              
              {settlements.length === 0 ? (
                <Typography color="text.secondary" align="center" py={4}>
                  No settlement history
                </Typography>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>From</TableCell>
                        <TableCell>To</TableCell>
                        <TableCell>Amount</TableCell>
                        <TableCell>Date</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {settlements.map((settlement, index) => (
                        <TableRow key={index}>
                          <TableCell>{settlement.fromUser.name}</TableCell>
                          <TableCell>{settlement.toUser.name}</TableCell>
                          <TableCell>
                            <Typography color="success.main" fontWeight="medium">
                              ${settlement.amount.toFixed(2)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {new Date(settlement.createdAt).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
              
              <Button
                fullWidth
                variant="outlined"
                onClick={fetchSettlements}
                sx={{ mt: 2 }}
              >
                Refresh History
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settlement;