import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import {
    Box,
    Drawer,
    AppBar,
    Toolbar,
    List,
    Typography,
    Divider,
    IconButton,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Avatar,
    Menu,
    MenuItem,
    FormControl,
    Select,
    Chip,
} from '@mui/material';
import {
    Menu as MenuIcon,
    Dashboard as DashboardIcon,
    People as PeopleIcon,
    Payment as PaymentIcon,
    FitnessCenter as FitnessIcon,
    Restaurant as RestaurantIcon,
    Settings as SettingsIcon,
    Logout as LogoutIcon,
    Business as BusinessIcon,
    ListAlt as ListAltIcon,
} from '@mui/icons-material';
import { logout } from '../store/slices/authSlice';
import { fetchGyms, setSelectedGym } from '../store/slices/gymsSlice';

const drawerWidth = 240;

const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard', roles: ['admin', 'owner', 'manager', 'instructor'] },
    { text: 'Gyms', icon: <BusinessIcon />, path: '/gyms', roles: ['admin', 'owner'] },
    { text: 'Members', icon: <PeopleIcon />, path: '/members', roles: ['admin', 'owner', 'manager', 'receptionist'] },
    { text: 'Payments', icon: <PaymentIcon />, path: '/payments', roles: ['admin', 'owner', 'manager'] },
    { text: 'Workouts', icon: <FitnessIcon />, path: '/workouts', roles: ['admin', 'owner', 'manager', 'instructor'] },
    { text: 'Nutrition', icon: <RestaurantIcon />, path: '/nutrition', roles: ['admin', 'owner', 'manager', 'instructor'] },
    { text: 'Plans', icon: <ListAltIcon />, path: '/plans', roles: ['admin', 'owner', 'manager'] },
    { text: 'Settings', icon: <SettingsIcon />, path: '/settings', roles: ['admin', 'owner', 'manager'] },
];

const Layout = () => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const { user } = useSelector((state) => state.auth);
    const { list: gyms, selectedGymId } = useSelector((state) => state.gyms);

    useEffect(() => {
        if (['admin', 'owner'].includes(user?.role)) {
            dispatch(fetchGyms());
        }
    }, [dispatch, user]);

    // Set default gym if none selected
    useEffect(() => {
        if (!selectedGymId && gyms.length > 0) {
            dispatch(setSelectedGym(gyms[0]._id));
        }
    }, [gyms, selectedGymId, dispatch]);

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        handleMenuClose();
        dispatch(logout());
        navigate('/login');
    };

    const handleGymChange = (event) => {
        dispatch(setSelectedGym(event.target.value));
        // Refresh the current page to update data for the new gym
        window.location.reload();
    };

    const handleNavigate = (path) => {
        navigate(path);
        setMobileOpen(false);
    };

    const filteredMenuItems = menuItems.filter(item =>
        item.roles.includes(user?.role)
    );

    const activeGym = gyms.find(g => g._id === selectedGymId);

    const drawer = (
        <div>
            <Toolbar sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', py: 2 }}>
                <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    🏋️‍♂️ GymPro+
                </Typography>
                {user && (
                    <Box sx={{ mt: 1 }}>
                        <Typography variant="caption" color="textSecondary" sx={{ textTransform: 'uppercase', fontWeight: 'bold' }}>
                            {user.role}
                        </Typography>
                    </Box>
                )}
            </Toolbar>
            <Divider />

            {['admin', 'owner'].includes(user?.role) && gyms.length > 1 && (
                <Box sx={{ p: 2 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel id="gym-select-label">Selecione o Ginásio</InputLabel>
                        <Select
                            labelId="gym-select-label"
                            value={selectedGymId || ''}
                            label="Selecione o Ginásio"
                            onChange={handleGymChange}
                        >
                            {gyms.map((gym) => (
                                <MenuItem key={gym._id} value={gym._id}>
                                    {gym.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
            )}

            {activeGym && (
                <Box sx={{ px: 2, pb: 2 }}>
                    <Chip
                        label={activeGym.platformSubscription?.status || 'trial'}
                        color={activeGym.platformSubscription?.status === 'active' ? 'success' : 'warning'}
                        size="small"
                        sx={{ width: '100%' }}
                    />
                </Box>
            )}

            <Divider />
            <List>
                {filteredMenuItems.map((item) => (
                    <ListItem key={item.text} disablePadding>
                        <ListItemButton
                            onClick={() => handleNavigate(item.path)}
                            selected={location.pathname === item.path}
                        >
                            <ListItemIcon sx={{ color: location.pathname === item.path ? 'primary.main' : 'inherit' }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText
                                primary={item.text}
                                primaryTypographyProps={{
                                    sx: { fontWeight: location.pathname === item.path ? 'bold' : 'normal' }
                                }}
                            />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
            <Divider />
            <List>
                <ListItem disablePadding>
                    <ListItemButton onClick={handleLogout}>
                        <ListItemIcon>
                            <LogoutIcon />
                        </ListItemIcon>
                        <ListItemText primary="Logout" />
                    </ListItemButton>
                </ListItem>
            </List>
        </div>
    );

    return (
        <Box sx={{ display: 'flex' }}>
            <AppBar
                position="fixed"
                sx={{
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    ml: { sm: `${drawerWidth}px` },
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { sm: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
                        {activeGym?.name || 'GymPro+'}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography variant="body2" sx={{ mr: 2, display: { xs: 'none', md: 'block' } }}>
                            {user?.profile?.fullName}
                        </Typography>
                        <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
                            <Avatar src={user?.profile?.photo} alt={user?.profile?.firstName} />
                        </IconButton>
                        <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleMenuClose}
                            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                        >
                            <MenuItem onClick={() => { handleMenuClose(); navigate('/profile'); }}>Perfil</MenuItem>
                            <Divider />
                            <MenuItem onClick={handleLogout}>Sair</MenuItem>
                        </Menu>
                    </Box>
                </Toolbar>
            </AppBar>
            <Box
                component="nav"
                sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{
                        keepMounted: true,
                    }}
                    sx={{
                        display: { xs: 'block', sm: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                >
                    {drawer}
                </Drawer>
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                    open
                >
                    {drawer}
                </Drawer>
            </Box>
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: 3,
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                }}
            >
                <Toolbar />
                <Outlet />
            </Box>
        </Box>
    );
};

export default Layout;
