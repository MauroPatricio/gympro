import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
    Typography,
    Box,
    Grid,
    Card,
    CardContent,
    Button,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    Chip,
    Divider,
    List,
    ListItem,
    ListItemIcon,
    ListItemText
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    CheckCircle as CheckIcon,
    Schedule as ScheduleIcon,
    AttachMoney as MoneyIcon
} from '@mui/icons-material';
import { planService } from '../services/api';

const Plans = () => {
    const { selectedGymId } = useSelector((state) => state.gyms);
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [editPlan, setEditPlan] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        duration: 'monthly',
        features: '',
        description: ''
    });

    const fetchPlans = async () => {
        setLoading(true);
        try {
            const response = await planService.getAll();
            setPlans(response.data);
        } catch (error) {
            console.error('Error fetching plans:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedGymId) {
            fetchPlans();
        }
    }, [selectedGymId]);

    const handleOpen = (plan = null) => {
        if (plan) {
            setEditPlan(plan);
            setFormData({
                name: plan.name,
                price: plan.price,
                duration: plan.duration,
                features: plan.features.join(', '),
                description: plan.description || ''
            });
        } else {
            setEditPlan(null);
            setFormData({
                name: '',
                price: '',
                duration: 'monthly',
                features: '',
                description: ''
            });
        }
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleSubmit = async () => {
        const data = {
            ...formData,
            features: formData.features.split(',').map(f => f.trim()).filter(f => f)
        };
        try {
            if (editPlan) {
                await planService.update(editPlan._id, data);
            } else {
                await planService.create(data);
            }
            fetchPlans();
            handleClose();
        } catch (error) {
            console.error('Error saving plan:', error);
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800 }}>Planos de Membresia</Typography>
                    <Typography variant="body1" color="text.secondary">
                        Configure as ofertas e preços para os seus alunos.
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpen()}
                    sx={{ borderRadius: 2 }}
                >
                    Novo Plano
                </Button>
            </Box>

            <Grid container spacing={3}>
                {plans.filter(p => p.isActive).map((plan) => (
                    <Grid item xs={12} md={6} lg={4} key={plan._id}>
                        <Card sx={{
                            borderRadius: 4,
                            border: editPlan?._id === plan._id ? '2px solid' : 'none',
                            borderColor: 'primary.main',
                            position: 'relative',
                            overflow: 'visible'
                        }}>
                            <CardContent sx={{ p: 3 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                    <Typography variant="h6" sx={{ fontWeight: 700 }}>{plan.name}</Typography>
                                    <IconButton size="small" onClick={() => handleOpen(plan)}><EditIcon fontSize="small" /></IconButton>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'baseline', mb: 2 }}>
                                    <Typography variant="h4" sx={{ fontWeight: 800 }}>{plan.price.toLocaleString()}</Typography>
                                    <Typography variant="subtitle1" color="text.secondary" sx={{ ml: 1 }}>MT / mês</Typography>
                                </Box>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                    {plan.description || 'Sem descrição adicional.'}
                                </Typography>
                                <Divider sx={{ mb: 2 }} />
                                <List dense sx={{ mb: 2 }}>
                                    {plan.features.map((feature, i) => (
                                        <ListItem key={i} disableGutters>
                                            <ListItemIcon sx={{ minWidth: 32 }}>
                                                <CheckIcon color="success" fontSize="small" />
                                            </ListItemIcon>
                                            <ListItemText primary={feature} />
                                        </ListItem>
                                    ))}
                                </List>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Dialog */}
            <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
                <DialogTitle sx={{ fontWeight: 700 }}>{editPlan ? 'Editar Plano' : 'Novo Plano'}</DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Nome do Plano"
                            fullWidth
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                        <TextField
                            label="Preço (MT)"
                            type="number"
                            fullWidth
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        />
                        <TextField
                            label="Características (separadas por vírgula)"
                            fullWidth
                            multiline
                            rows={2}
                            value={formData.features}
                            onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                        />
                        <TextField
                            label="Descrição"
                            fullWidth
                            multiline
                            rows={3}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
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

export default Plans;
