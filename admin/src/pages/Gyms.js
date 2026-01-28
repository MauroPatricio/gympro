import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Typography,
    Box,
    Grid,
    Card,
    CardContent,
    Button,
    IconButton,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    CardActions,
    Chip,
    Divider
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Settings as SettingsIcon,
    LocationOn as LocationIcon,
    Phone as PhoneIcon
} from '@mui/icons-material';
import { fetchGyms, setSelectedGym } from '../store/slices/gymsSlice';
import { gymService } from '../services/api';

const Gyms = () => {
    const dispatch = useDispatch();
    const { list: gyms, loading } = useSelector((state) => state.gyms);
    const [open, setOpen] = useState(false);
    const [editGym, setEditGym] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        contact: { email: '', phone: '' },
        address: { city: '', province: '' }
    });

    useEffect(() => {
        dispatch(fetchGyms());
    }, [dispatch]);

    const handleOpen = (gym = null) => {
        if (gym) {
            setEditGym(gym);
            setFormData({
                name: gym.name,
                description: gym.description || '',
                contact: gym.contact || { email: '', phone: '' },
                address: gym.address || { city: '', province: '' }
            });
        } else {
            setEditGym(null);
            setFormData({
                name: '',
                description: '',
                contact: { email: '', phone: '' },
                address: { city: '', province: '' }
            });
        }
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleSubmit = async () => {
        try {
            if (editGym) {
                await gymService.update(editGym._id, formData);
            } else {
                await gymService.create(formData);
            }
            dispatch(fetchGyms());
            handleClose();
        } catch (error) {
            console.error('Error saving gym:', error);
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800 }}>
                        Gerir Ginásios
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Crie e configure os seus centros desportivos.
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpen()}
                    sx={{ borderRadius: 2, px: 3 }}
                >
                    Novo Ginásio
                </Button>
            </Box>

            <Grid container spacing={3}>
                {gyms.map((gym) => (
                    <Grid item xs={12} md={6} lg={4} key={gym._id}>
                        <Card sx={{ borderRadius: 4, height: '100%', display: 'flex', flexDirection: 'column', transition: '0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: 6 } }}>
                            <CardContent sx={{ flexGrow: 1 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                        {gym.name}
                                    </Typography>
                                    <Chip
                                        label={gym.status}
                                        color={gym.status === 'active' ? 'success' : 'default'}
                                        size="small"
                                    />
                                </Box>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, height: 40, overflow: 'hidden' }}>
                                    {gym.description || 'Sem descrição.'}
                                </Typography>
                                <Divider sx={{ mb: 2 }} />
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                    <LocationIcon sx={{ fontSize: 18, mr: 1, color: 'text.secondary' }} />
                                    <Typography variant="body2">{gym.address.city}, {gym.address.province}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <PhoneIcon sx={{ fontSize: 18, mr: 1, color: 'text.secondary' }} />
                                    <Typography variant="body2">{gym.contact.phone}</Typography>
                                </Box>
                            </CardContent>
                            <CardActions sx={{ p: 2, pt: 0 }}>
                                <Button size="small" startIcon={<EditIcon />} onClick={() => handleOpen(gym)}>Editar</Button>
                                <Button size="small" startIcon={<SettingsIcon />} color="secondary">Branding</Button>
                                <Box sx={{ flexGrow: 1 }} />
                                <IconButton size="small" color="error"><DeleteIcon /></IconButton>
                            </CardActions>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Create/Edit Dialog */}
            <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 700 }}>
                    {editGym ? 'Editar Ginásio' : 'Novo Ginásio'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Nome do Ginásio"
                            fullWidth
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                        <TextField
                            label="Descrição"
                            fullWidth
                            multiline
                            rows={3}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                        <Grid container spacing={2}>
                            <Grid item xs={6}>
                                <TextField
                                    label="Cidade"
                                    fullWidth
                                    value={formData.address.city}
                                    onChange={(e) => setFormData({ ...formData, address: { ...formData.address, city: e.target.value } })}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    label="Telefone"
                                    fullWidth
                                    value={formData.contact.phone}
                                    onChange={(e) => setFormData({ ...formData, contact: { ...formData.contact, phone: e.target.value } })}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={handleClose}>Cancelar</Button>
                    <Button variant="contained" onClick={handleSubmit}>Guardar</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Gyms;
