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
    Tooltip
} from '@mui/material';
import {
    Search as SearchIcon,
    Visibility as ViewIcon,
    Edit as EditIcon,
    Add as AddIcon,
    FilterList as FilterIcon
} from '@mui/icons-material';
import { fetchMembers } from '../store/slices/membersSlice';

const Members = () => {
    const dispatch = useDispatch();
    const { list, loading, pagination } = useSelector((state) => state.members);
    const { selectedGymId } = useSelector((state) => state.gyms);
    const [search, setSearch] = useState('');

    useEffect(() => {
        dispatch(fetchMembers({ search }));
    }, [dispatch, selectedGymId, search]);

    if (loading && list.length === 0) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800 }}>Membros</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Total de {pagination.total || 0} membros registados.
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} sx={{ borderRadius: 2 }}>
                    Novo Membro
                </Button>
            </Box>

            <Paper sx={{ p: 2, mb: 3, borderRadius: 3 }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                        size="small"
                        placeholder="Pesquisar por nome ou ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        sx={{ flexGrow: 1 }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon />
                                </InputAdornment>
                            ),
                        }}
                    />
                    <Button startIcon={<FilterIcon />}>Filtros</Button>
                </Box>
            </Paper>

            <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'grey.50' }}>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Membro</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Estado</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Plano</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Data de Início</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600 }}>Ações</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {list.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                                    <Typography color="text.secondary">Nenhum membro encontrado neste ginásio.</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            list.map((member) => (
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
                                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                            {member.memberData?.membershipId}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={member.status}
                                            size="small"
                                            variant="outlined"
                                            color={member.status === 'active' ? 'success' : member.status === 'trial' ? 'primary' : 'default'}
                                            sx={{ fontWeight: 600, textTransform: 'capitalize' }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">Mensal (Premium)</Typography>
                                        <Typography variant="caption" color="error">Expira em 5 dias</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">
                                            {new Date(member.createdAt).toLocaleDateString()}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Ver Perfil">
                                            <IconButton size="small"><ViewIcon /></IconButton>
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
        </Box>
    );
};

export default Members;
