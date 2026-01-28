import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Typography,
    Grid,
    Paper,
    Box,
    CircularProgress,
    Card,
    CardContent,
    Avatar,
    LinearProgress,
    Chip
} from '@mui/material';
import {
    PeopleAlt as PeopleIcon,
    MonetizationOn as RevenueIcon,
    Star as StarIcon,
    TrendingUp as TrendingIcon,
    ArrowUpward as ArrowUpIcon,
    FitnessCenter as ExercisesIcon
} from '@mui/icons-material';
import { fetchDashboardAnalytics } from '../store/slices/analyticsSlice';

const StatCard = ({ title, value, icon, color, trend }) => (
    <Card sx={{
        height: '100%',
        background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
        color: 'white',
        borderRadius: 4,
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
    }}>
        <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', width: 48, height: 48 }}>
                    {icon}
                </Avatar>
                {trend && (
                    <Chip
                        size="small"
                        label={trend}
                        icon={<ArrowUpIcon style={{ color: 'white', fontSize: 16 }} />}
                        sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: 'white', border: 'none' }}
                    />
                )}
            </Box>
            <Typography variant="h6" sx={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase' }}>
                {title}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, mt: 1 }}>
                {value}
            </Typography>
        </CardContent>
    </Card>
);

const Dashboard = () => {
    const dispatch = useDispatch();
    const { dashboard, loading } = useSelector((state) => state.analytics);
    const { selectedGymId } = useSelector((state) => state.gyms);

    useEffect(() => {
        dispatch(fetchDashboardAnalytics());
    }, [dispatch, selectedGymId]);

    if (loading && !dashboard) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    const { metrics, multiGymStats } = dashboard?.data || { metrics: {} };

    return (
        <Box sx={{ flexGrow: 1 }}>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
                        Dashboard Inteligente
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Bem-vindo ao seu centro de comando operacional.
                    </Typography>
                </Box>
            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Membros Ativos"
                        value={metrics.activeMembers || 0}
                        icon={<PeopleIcon />}
                        color="#4f46e5"
                        trend="+12%"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Receita Mensal"
                        value={`${(metrics.monthlyRevenue || 0).toLocaleString()} MT`}
                        icon={<RevenueIcon />}
                        color="#059669"
                        trend="+8%"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Plano Favorito"
                        value={metrics.topPlan || 'N/A'}
                        icon={<StarIcon />}
                        color="#ea580c"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Check-ins Hoje"
                        value={metrics.checkinsToday || 0}
                        icon={<TrendingIcon />}
                        color="#7c3aed"
                        trend="+24%"
                    />
                </Grid>

                {/* Additional Insights Section */}
                <Grid item xs={12} md={8}>
                    <Paper sx={{ p: 4, borderRadius: 4 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                            Análise de Crescimento
                        </Typography>
                        <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.50', borderRadius: 2 }}>
                            <Typography color="text.secondary">Visualização Gráfica em Desenvolvimento</Typography>
                        </Box>
                    </Paper>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 4, borderRadius: 4, height: '100%' }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                            Performance por Ginásio
                        </Typography>
                        <Box sx={{ mt: 2 }}>
                            {multiGymStats?.map((gym, index) => (
                                <Box key={gym._id} sx={{ mb: 3 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{gym.name}</Typography>
                                        <Typography variant="body2" color="text.secondary">{gym.memberCount} membros</Typography>
                                    </Box>
                                    <LinearProgress
                                        variant="determinate"
                                        value={Math.min((gym.memberCount / 500) * 100, 100)}
                                        sx={{ height: 8, borderRadius: 4, bgcolor: 'grey.100', '& .MuiLinearProgress-bar': { bgcolor: index === 0 ? 'primary.main' : 'secondary.main' } }}
                                    />
                                </Box>
                            ))}
                            {(!multiGymStats || multiGymStats.length === 0) && (
                                <Typography variant="body2" color="text.secondary">
                                    Nenhum dado adicional disponível.
                                </Typography>
                            )}
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Dashboard;
