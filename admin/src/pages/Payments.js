import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    CircularProgress
} from '@mui/material';
import { fetchPayments } from '../store/slices/paymentsSlice';

const Payments = () => {
    const dispatch = useDispatch();
    const { list, loading } = useSelector((state) => state.payments);
    const { selectedGymId } = useSelector((state) => state.gyms);

    useEffect(() => {
        dispatch(fetchPayments());
    }, [dispatch, selectedGymId]);

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Payment History
            </Typography>
            <Paper sx={{ width: '100%', mb: 2 }}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Reference</TableCell>
                                <TableCell>Member</TableCell>
                                <TableCell>Amount</TableCell>
                                <TableCell>Method</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Date</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {list.map((payment) => (
                                <TableRow key={payment._id}>
                                    <TableCell>{payment.reference}</TableCell>
                                    <TableCell>{payment.userId?.profile?.firstName} {payment.userId?.profile?.lastName}</TableCell>
                                    <TableCell>{payment.amount} {payment.currency}</TableCell>
                                    <TableCell style={{ textTransform: 'capitalize' }}>{payment.method}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={payment.status}
                                            color={
                                                payment.status === 'completed' ? 'success' :
                                                    payment.status === 'pending' ? 'warning' : 'error'
                                            }
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>{new Date(payment.createdAt).toLocaleDateString()}</TableCell>
                                </TableRow>
                            ))}
                            {list.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">No payments found</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
};

export default Payments;
