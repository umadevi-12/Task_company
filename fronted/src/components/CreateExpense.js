import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Container,
  Paper,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import { expenseAPI, groupAPI } from '../services/api';
import { useNavigate, useParams } from 'react-router-dom';

const CreateExpense = () => {
  const { groupId } = useParams();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [splitType, setSplitType] = useState('equal');
  const [participants, setParticipants] = useState([]);
  const [selectedParticipants, setSelectedParticipants] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchGroupMembers = useCallback(async () => {
    try {
      const response = await groupAPI.getGroupMembers(groupId);
      setParticipants(response.data);
    } catch (error) {
      console.error('Error fetching group members:', error);
    }
  }, [groupId]);

  useEffect(() => {
    if (groupId) {
      fetchGroupMembers();
    }
  }, [groupId, fetchGroupMembers]);

  const handleAddParticipant = (participant) => {
    if (!selectedParticipants.some(p => p.userId === participant.userId)) {
      setSelectedParticipants(prev => [...prev, { ...participant, amount: 0, percentage: 0 }]);
    }
  };

  const handleRemoveParticipant = (userId) => {
    setSelectedParticipants(prev => prev.filter(p => p.userId !== userId));
  };

  const handleAmountChange = (userId, value) => {
    setSelectedParticipants(prev =>
      prev.map(p =>
        p.userId === userId ? { ...p, amount: parseFloat(value) || 0 } : p
      )
    );
  };

  const handlePercentageChange = (userId, value) => {
    setSelectedParticipants(prev =>
      prev.map(p =>
        p.userId === userId ? { ...p, percentage: parseFloat(value) || 0 } : p
      )
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const expenseData = {
        description,
        amount: parseFloat(amount),
        groupId: groupId || null,
        splitType,
        splits: selectedParticipants.map(p => ({
          userId: p.userId,
          email: p.email,
          name: p.name,
          amount: p.amount,
          percentage: p.percentage
        }))
      };
      
      await expenseAPI.createExpense(expenseData);
      navigate(groupId ? `/groups/${groupId}` : '/dashboard');
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom>
            Add New Expense
          </Typography>
          
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  label="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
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
              </Grid>
              
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>Split Type</InputLabel>
                  <Select
                    value={splitType}
                    label="Split Type"
                    onChange={(e) => setSplitType(e.target.value)}
                  >
                    <MenuItem value="equal">Equal</MenuItem>
                    <MenuItem value="exact">Exact Amount</MenuItem>
                    <MenuItem value="percent">Percentage</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              {/* Participants Selection */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Participants
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  {participants.map(participant => (
                    <Chip
                      key={participant.userId}
                      label={participant.name}
                      onClick={() => handleAddParticipant(participant)}
                      sx={{ m: 0.5 }}
                    />
                  ))}
                </Box>
                
                {selectedParticipants.length > 0 && (
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Name</TableCell>
                          {splitType === 'exact' && <TableCell>Amount</TableCell>}
                          {splitType === 'percent' && <TableCell>Percentage</TableCell>}
                          <TableCell align="right">Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedParticipants.map(participant => (
                          <TableRow key={participant.userId}>
                            <TableCell>{participant.name}</TableCell>
                            {splitType === 'exact' && (
                              <TableCell>
                                <TextField
                                  size="small"
                                  type="number"
                                  step="0.01"
                                  value={participant.amount}
                                  onChange={(e) => handleAmountChange(participant.userId, e.target.value)}
                                />
                              </TableCell>
                            )}
                            {splitType === 'percent' && (
                              <TableCell>
                                <TextField
                                  size="small"
                                  type="number"
                                  step="0.1"
                                  value={participant.percentage}
                                  onChange={(e) => handlePercentageChange(participant.userId, e.target.value)}
                                />
                              </TableCell>
                            )}
                            <TableCell align="right">
                              <IconButton
                                size="small"
                                onClick={() => handleRemoveParticipant(participant.userId)}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Grid>
              
              <Grid item xs={12}>
                <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading || selectedParticipants.length === 0}
                  >
                    {loading ? 'Creating...' : 'Create Expense'}
                  </Button>
                  
                  <Button
                    variant="outlined"
                    onClick={() => navigate(-1)}
                  >
                    Cancel
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Box>
    </Container>
  );
};

export default CreateExpense;