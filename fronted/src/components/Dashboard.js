import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  Button,
  Chip,
  CircularProgress
} from '@mui/material';
import { Add as AddIcon, Groups as GroupsIcon } from '@mui/icons-material';
import { userAPI, groupAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [profile, setProfile] = useState(null);
  const [balances, setBalances] = useState(null);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [profileRes, balancesRes, groupsRes] = await Promise.all([
        userAPI.getProfile(),
        userAPI.getBalances(),
        groupAPI.getGroups()
      ]);

      setProfile(profileRes.data);
      setBalances(balancesRes.data);
      setGroups(groupsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Welcome, {profile?.name || 'User'}
      </Typography>

      <Grid container spacing={3}>
        {/* Balance Cards */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Owed
              </Typography>
              <Typography variant="h4" color="error">
                ${balances?.totalOwed?.toFixed(2) || '0.00'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total to Receive
              </Typography>
              <Typography variant="h4" color="success.main">
                ${balances?.totalToReceive?.toFixed(2) || '0.00'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Net Balance
              </Typography>
              <Typography variant="h4" color={balances?.globalBalance >= 0 ? "success.main" : "error"}>
                ${balances?.globalBalance?.toFixed(2) || '0.00'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Groups Section */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  <GroupsIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Your Groups
                </Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/groups/create')}>
                  Create Group
                </Button>
              </Box>

              {groups.length === 0 ? (
                <Typography color="text.secondary" align="center" py={4}>
                  No groups yet. Create your first group!
                </Typography>
              ) : (
                <Grid container spacing={2}>
                  {groups.map((group) => (
                    <Grid item xs={12} md={6} key={group._id}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            {group.name}
                          </Typography>
                          <Typography color="text.secondary" gutterBottom>
                            {group.description || 'No description'}
                          </Typography>
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Chip label={`${group.members?.length || 0} members`} size="small" />
                            <Button size="small" onClick={() => navigate(`/groups/${group._id}`)}>
                              View Details
                            </Button>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Balances */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Balances
              </Typography>
              {balances?.balances?.length === 0 ? (
                <Typography color="text.secondary" align="center" py={4}>
                  No balances yet
                </Typography>
              ) : (
                <List>
                  {balances?.balances?.slice(0, 5).map((balance, index) => (
                    <ListItem key={index} divider>
                      <ListItemText
                        primary={
                          balance.fromUser?.userId === profile?.uid
                            ? `You owe ${balance.toUser?.name}`
                            : `${balance.fromUser?.name} owes you`
                        }
                        secondary={`Amount: $${balance.amount?.toFixed(2) || '0.00'}`}
                      />
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => navigate('/settlements', { state: { balance } })}
                      >
                        Settle
                      </Button>
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
