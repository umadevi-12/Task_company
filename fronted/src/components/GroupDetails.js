import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  List,
  ListItem,
  ListItemText,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  PersonAdd as PersonAddIcon
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { groupAPI, expenseAPI, balanceAPI } from '../services/api';

const GroupDetails = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState([]);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [openAddMember, setOpenAddMember] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchGroupDetails = useCallback(async () => {
    try {
      setLoading(true);
      const [groupRes, expensesRes, balancesRes] = await Promise.all([
        groupAPI.getGroupMembers(groupId),
        expenseAPI.getExpenses(groupId),
        balanceAPI.getGroupBalances(groupId)
      ]);
      
      // Get group info from the first API
      const groups = await groupAPI.getGroups();
      const currentGroup = groups.data.find(g => g._id === groupId);
      
      setGroup(currentGroup);
      setExpenses(expensesRes.data);
      setBalances(balancesRes.data);
    } catch (error) {
      console.error('Error fetching group details:', error);
      setError('Failed to load group details');
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    fetchGroupDetails();
  }, [fetchGroupDetails]);

  const handleAddMember = async () => {
    try {
      await groupAPI.addMember(groupId, newMemberEmail);
      setSuccess('Member added successfully!');
      setNewMemberEmail('');
      setOpenAddMember(false);
      fetchGroupDetails();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      try {
        await groupAPI.removeMember(groupId, userId);
        setSuccess('Member removed successfully!');
        fetchGroupDetails();
      } catch (error) {
        setError(error.response?.data?.error || 'Failed to remove member');
      }
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await expenseAPI.deleteExpense(expenseId);
        setSuccess('Expense deleted successfully!');
        fetchGroupDetails();
      } catch (error) {
        setError(error.response?.data?.error || 'Failed to delete expense');
      }
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!group) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">Group not found</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4">{group.name}</Typography>
          <Typography color="text.secondary">{group.description}</Typography>
          <Chip 
            label={`Admin: ${group.admin}`} 
            size="small" 
            variant="outlined" 
            sx={{ mt: 1 }}
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={() => setOpenAddMember(true)}
          >
            Add Member
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate(`/expenses/create/${groupId}`)}
          >
            Add Expense
          </Button>
        </Box>
      </Box>

      {/* Messages */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Members Section */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Members ({group.members.length})
              </Typography>
              <List>
                {group.members.map((member, index) => (
                  <ListItem
                    key={index}
                    secondaryAction={
                      group.admin === member.userId ? (
                        <Chip label="Admin" size="small" />
                      ) : (
                        <IconButton
                          edge="end"
                          aria-label="delete"
                          onClick={() => handleRemoveMember(member.userId)}
                          size="small"
                        >
                          <DeleteIcon />
                        </IconButton>
                      )
                    }
                  >
                    <ListItemText
                      primary={member.name}
                      secondary={member.email}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Balances Section */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Group Balances
              </Typography>
              {balances.length === 0 ? (
                <Typography color="text.secondary" align="center" py={2}>
                  No balances yet
                </Typography>
              ) : (
                <List>
                  {balances.slice(0, 5).map((balance, index) => (
                    <ListItem key={index} divider>
                      <ListItemText
                        primary={`${balance.fromUser.name} → ${balance.toUser.name}`}
                        secondary={`$${balance.amount.toFixed(2)}`}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
              <Button
                fullWidth
                variant="outlined"
                onClick={() => navigate('/debts', { state: { groupId } })}
                sx={{ mt: 2 }}
              >
                Simplify Debts
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Expenses */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Expenses
              </Typography>
              {expenses.length === 0 ? (
                <Typography color="text.secondary" align="center" py={2}>
                  No expenses yet
                </Typography>
              ) : (
                <List>
                  {expenses.slice(0, 5).map((expense) => (
                    <ListItem
                      key={expense._id}
                      divider
                      secondaryAction={
                        <IconButton
                          edge="end"
                          aria-label="delete"
                          onClick={() => handleDeleteExpense(expense._id)}
                          size="small"
                        >
                          <DeleteIcon />
                        </IconButton>
                      }
                    >
                      <ListItemText
                        primary={expense.description}
                        secondary={`$${expense.amount.toFixed(2)} by ${expense.payer.name}`}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
              <Button
                fullWidth
                variant="outlined"
                onClick={() => navigate('/expenses')}
                sx={{ mt: 2 }}
              >
                View All Expenses
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Expenses Table */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                All Expenses
              </Typography>
              {expenses.length === 0 ? (
                <Typography color="text.secondary" align="center" py={4}>
                  No expenses yet. Create your first expense!
                </Typography>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Description</TableCell>
                        <TableCell>Amount</TableCell>
                        <TableCell>Paid By</TableCell>
                        <TableCell>Split Type</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {expenses.map((expense) => (
                        <TableRow key={expense._id}>
                          <TableCell>{expense.description}</TableCell>
                          <TableCell>
                            <Typography fontWeight="medium">
                              ${expense.amount.toFixed(2)}
                            </Typography>
                          </TableCell>
                          <TableCell>{expense.payer.name}</TableCell>
                          <TableCell>
                            <Chip 
                              label={expense.splitType} 
                              size="small" 
                              color="primary"
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>
                            {new Date(expense.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              onClick={() => navigate(`/expenses/edit/${expense._id}`)}
                              sx={{ mr: 1 }}
                            >
                              Edit
                            </Button>
                            <Button
                              size="small"
                              color="error"
                              onClick={() => handleDeleteExpense(expense._id)}
                            >
                              Delete
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Add Member Dialog */}
      <Dialog open={openAddMember} onClose={() => setOpenAddMember(false)}>
        <DialogTitle>Add Member to Group</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Email Address"
            type="email"
            fullWidth
            variant="outlined"
            value={newMemberEmail}
            onChange={(e) => setNewMemberEmail(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddMember(false)}>Cancel</Button>
          <Button onClick={handleAddMember} variant="contained">
            Add Member
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default GroupDetails;