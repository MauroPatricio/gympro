import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box,
    Typography,
    Button,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    CircularProgress
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { fetchNutritionPlans, createNutritionPlan } from '../store/slices/nutritionSlice';

const Nutrition = () => {
    const dispatch = useDispatch();
    const [openDialog, setOpenDialog] = useState(false);
    const { list, loading } = useSelector((state) => state.nutrition);

    // Minimal form state for demo
    const [newPlanName, setNewPlanName] = useState('');

    useEffect(() => {
        dispatch(fetchNutritionPlans());
    }, [dispatch]);

    const handleCreate = () => {
        dispatch(createNutritionPlan({ name: newPlanName, meals: [] }));
        setOpenDialog(false);
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Nutrition Plans</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setOpenDialog(true)}
                >
                    New Plan
                </Button>
            </Box>

            {loading ? (
                <CircularProgress />
            ) : (
                <Paper sx={{ width: '100%', mb: 2 }}>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Name</TableCell>
                                    <TableCell>Assigned To</TableCell>
                                    <TableCell>Calories (Target)</TableCell>
                                    <TableCell>Created By</TableCell>
                                    <TableCell>Date</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {list.map((plan) => (
                                    <TableRow key={plan._id}>
                                        <TableCell>{plan.name}</TableCell>
                                        <TableCell>{plan.userId?.profile?.firstName || 'Unassigned'}</TableCell>
                                        <TableCell>{plan.dailyTargets?.calories || 0}</TableCell>
                                        <TableCell>{plan.createdBy?.profile?.firstName}</TableCell>
                                        <TableCell>{new Date(plan.createdAt).toLocaleDateString()}</TableCell>
                                    </TableRow>
                                ))}
                                {list.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center">No nutrition plans found</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            )}

            <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                <DialogTitle>Create Nutrition Plan</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Plan Name"
                        fullWidth
                        value={newPlanName}
                        onChange={(e) => setNewPlanName(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button onClick={handleCreate} variant="contained">Create</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Nutrition;
