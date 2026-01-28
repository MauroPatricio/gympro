import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    CircularProgress,
    Box,
    Chip,
    Avatar,
    IconButton,
    TextField,
    InputAdornment,
    Button,
    Tooltip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem
} from '@mui/material';
import {
    Search as SearchIcon,
    Edit as EditIcon,
    Add as AddIcon,
    Email as EmailIcon,
    Badge as BadgeIcon
} from '@mui/icons-material';
import { userService } from '../services/api';

const Staff = () => {
    const { selectedGymId } = useSelector((state) => state.gyms);
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);

    const fetchStaff = async () => {
        setLoading(true);
        try {
            const response = await userService.getAll({
                role: ['manager', 'instructor', 'receptionist'],
                search
            });
            setStaff(response.data);
        } catch (error) {
            console.error('Error fetching staff:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStaff();
    }, [selectedGymId, search]);

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800 }}>Equipa & Staff</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Gerencie os instrutores e gestores operacional do ginásio.
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} sx={{ borderRadius: 2 }} onClick={() => setOpen(true)}>
                    Adicionar Colaborador
                </Button>
            </Box>

            <Paper sx={{ p: 2, mb: 3, borderRadius: 3 }}>
                <TextField
                    size="small"
                    placeholder="Pesquisar por nome ou cargo..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    sx={{ width: '100%' }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }}
                />
            </Paper>

            <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'grey.50' }}>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Colaborador</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Cargo</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Especialidade</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Estado</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600 }}>Ações</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                                    <CircularProgress size={24} />
                                </TableCell>
                            </TableRow>
                        ) : staff.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                                    <Typography color="text.secondary">Nenhum colaborador encontrado.</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            staff.map((member) => (
                                <TableRow key={member._id} hover>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar src={member.profile?.photo} sx={{ width: 40, height: 40 }}>
                                                {member.profile?.firstName[0]}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    {member.profile?.firstName} {member.profile?.lastName}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {member.email}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={member.role}
                                            size="small"
                                            sx={{ textTransform: 'capitalize', fontWeight: 600 }}
                                            color={member.role === 'manager' ? 'secondary' : 'default'}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">
                                            {member.instructorData?.specializations?.join(', ') || 'N/A'}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={member.status}
                                            size="small"
                                            variant="outlined"
                                            color={member.status === 'active' ? 'success' : 'default'}
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Enviar Email">
                                            <IconButton size="small"><EmailIcon /></IconButton>
                                        </Tooltip>
                                        <Tooltip title="Editar">
                                            <IconButton size="small"><EditIcon /></IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Placeholder Dialog for Add Staff */}
            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle sx={{ fontWeight: 700 }}>Adicionar Colaborador</DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField label="Nome Completo" fullWidth size="small" />
                        <TextField label="Email" fullWidth size="small" />
                        <TextField select label="Cargo" fullWidth size="small" defaultValue="instructor">
                            <MenuItem value="manager">Gestor</MenuItem>
                            <MenuItem value="instructor">Instrutor</MenuItem>
                            <MenuItem value="receptionist">Rececionista</MenuItem>
                        </TextField>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setOpen(false)}>Cancelar</Button>
                    <Button variant="contained">Convidar</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Staff;
