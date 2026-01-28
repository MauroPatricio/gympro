import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box,
    Typography,
    Button,
    Tabs,
    Tab,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    CircularProgress
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { fetchWorkouts, fetchExercises } from '../store/slices/workoutsSlice';

const Workouts = () => {
    const dispatch = useDispatch();
    const [tab, setTab] = useState(0);
    const [openDialog, setOpenDialog] = useState(false);
    const { list, exercises, loading } = useSelector((state) => state.workouts);

    useEffect(() => {
        if (tab === 0) dispatch(fetchWorkouts());
        if (tab === 1) dispatch(fetchExercises());
    }, [dispatch, tab]);

    const handleTabChange = (event, newValue) => {
        setTab(newValue);
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Workout Management</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setOpenDialog(true)}
                >
                    {tab === 0 ? 'New Workout' : 'New Exercise'}
                </Button>
            </Box>

            <Paper sx={{ width: '100%', mb: 2 }}>
                <Tabs value={tab} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    <Tab label="Workouts Plans" />
                    <Tab label="Exercise Library" />
                </Tabs>

                {loading ? (
                    <Box p={3} display="flex" justifyContent="center">
                        <CircularProgress />
                    </Box>
                ) : (
                    <TabPanel value={tab} index={0}>
                        <WorkoutList workouts={list} />
                    </TabPanel>
                )}

                {!loading && (
                    <TabPanel value={tab} index={1}>
                        <ExerciseList exercises={exercises} />
                    </TabPanel>
                )}
            </Paper>

            {/* Placeholder Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                <DialogTitle>Create New {tab === 0 ? 'Workout' : 'Exercise'}</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Name"
                        fullWidth
                        variant="outlined"
                    />
                    <TextField
                        margin="dense"
                        label="Description"
                        fullWidth
                        multiline
                        rows={3}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button variant="contained">Create</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index} style={{ padding: 24 }}>
        {value === index && children}
    </div>
);

const WorkoutList = ({ workouts }) => (
    <TableContainer>
        <Table>
            <TableHead>
                <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Assigned To</TableCell>
                    <TableCell>Instructor</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {workouts.map((workout) => (
                    <TableRow key={workout._id}>
                        <TableCell>{workout.name}</TableCell>
                        <TableCell>{workout.userId?.profile?.firstName} {workout.userId?.profile?.lastName}</TableCell>
                        <TableCell>{workout.instructorId?.profile?.firstName}</TableCell>
                        <TableCell>
                            <Chip label={workout.status} size="small" color={workout.status === 'completed' ? 'success' : 'default'} />
                        </TableCell>
                        <TableCell>{new Date(workout.scheduledFor || workout.createdAt).toLocaleDateString()}</TableCell>
                    </TableRow>
                ))}
                {workouts.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={5} align="center">No workouts found</TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
    </TableContainer>
);

const ExerciseList = ({ exercises }) => (
    <TableContainer>
        <Table>
            <TableHead>
                <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Video</TableCell>
                    <TableCell>Difficulty</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {exercises.map((exercise) => (
                    <TableRow key={exercise._id}>
                        <TableCell>{exercise.name}</TableCell>
                        <TableCell>{exercise.category}</TableCell>
                        <TableCell>{exercise.videoUrl ? 'Yes' : 'No'}</TableCell>
                        <TableCell><Chip label={exercise.difficulty} size="small" /></TableCell>
                    </TableRow>
                ))}
                {exercises.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={4} align="center">No exercises found</TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
    </TableContainer>
);

export default Workouts;
