// src/pages/Dashboard.tsx
import { useEffect, useState } from 'react';
import {
    Typography,
    Card,
    CardContent,
    CardActionArea,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    TextField,
    DialogActions,
    AppBar,
    Toolbar,
    Box,
    Chip,
    Paper,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { Add as AddIcon, RocketLaunch, TrendingUp, AccountBalanceWallet } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { PortfolioService } from '../services/api';
import type { Portfolio } from '../types';

export default function Dashboard() {
    const navigate = useNavigate();
    const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
    const [open, setOpen] = useState(false);
    const [newName, setNewName] = useState('');

    useEffect(() => {
        loadPortfolios();
    }, []);

    const loadPortfolios = async () => {
        try {
            const data = await PortfolioService.getAll();
            setPortfolios(data);
        } catch (error) {
            console.error("Erro ao carregar", error);
        }
    };

    const handleCreate = async () => {
        if (!newName) return;
        try {
            await PortfolioService.create({ name: newName });
            setOpen(false);
            setNewName('');
            loadPortfolios();
        } catch (error) {
            alert("Erro ao criar");
        }
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100%' }}>
            {/* BARRA SUPERIOR - FULL WIDTH */}
            <AppBar position="static" sx={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #333' }}>
                <Toolbar sx={{ px: 5 }}>
                    <RocketLaunch sx={{ mr: 2, color: 'primary.main', fontSize: 30 }} />
                    <Typography variant="h5" component="div" sx={{ flexGrow: 1, fontWeight: 'bold', letterSpacing: 2 }}>
                        CRYPTO<span style={{ color: '#00e676' }}>FOLIO</span>
                    </Typography>
                    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)} sx={{ px: 4 }}>
                        Nova Carteira
                    </Button>
                </Toolbar>
            </AppBar>

            {/* ÁREA DE CONTEÚDO */}
            <Box sx={{ flexGrow: 1, p: 5, overflow: 'auto' }}>

                {/* Título da Seção */}
                <Box sx={{ mb: 6, display: 'flex', alignItems: 'center', borderLeft: '4px solid #00e676', pl: 3 }}>
                    <Box>
                        <Typography variant="h3" sx={{ color: 'white', fontWeight: 800, textTransform: 'uppercase' }}>
                            Dashboard
                        </Typography>
                        <Typography variant="subtitle1" sx={{ color: 'gray', letterSpacing: 1 }}>
                            Visão Geral dos Ativos
                        </Typography>
                    </Box>
                </Box>

                {/* GRID DE CARTEIRAS */}
                {portfolios.length > 0 ? (
                    <Grid container spacing={4}>
                        {portfolios.map((portfolio) => (
                            /* ✅ SOLUÇÃO: Usando 'size' (Padrão v6) em vez de 'xs' direto */
                            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={portfolio.id}>
                                <Card sx={{ height: '100%', background: 'linear-gradient(145deg, #111 0%, #0a0a0a 100%)' }}>
                                    <CardActionArea onClick={() => navigate(`/portfolio/${portfolio.id}`)} sx={{ height: '100%', p: 2 }}>
                                        <CardContent>
                                            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
                                                <Box p={1.5} borderRadius={2} bgcolor="rgba(255,255,255,0.05)">
                                                    <AccountBalanceWallet sx={{ color: '#00e676', fontSize: 30 }} />
                                                </Box>
                                                {portfolio.total_value && portfolio.total_value > 0 ? (
                                                    <Chip icon={<TrendingUp />} label="ATIVO" color="primary" size="small"
                                                          sx={{ fontWeight: 'bold', borderRadius: 1 }} />
                                                ) : (
                                                    <Chip label="VAZIO" size="small" variant="outlined"
                                                          sx={{ borderColor: '#333', color: '#555', borderRadius: 1 }} />
                                                )}
                                            </Box>

                                            <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'white', mb: 1 }}>
                                                {portfolio.name}
                                            </Typography>

                                            <Typography color="text.secondary" variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                ID: #{portfolio.id.toString().padStart(4, '0')}
                                            </Typography>

                                            <Box sx={{ mt: 4, pt: 2, borderTop: '1px dashed #333', display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="caption" sx={{ color: '#666' }}>Criação</Typography>
                                                <Typography variant="caption" sx={{ color: '#aaa' }}>
                                                    {new Date(portfolio.created_at).toLocaleDateString()}
                                                </Typography>
                                            </Box>
                                        </CardContent>
                                    </CardActionArea>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                ) : (
                    /* ESTADO VAZIO */
                    <Box
                        sx={{
                            height: '60vh',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            border: '2px dashed #333',
                            borderRadius: 4,
                            backgroundColor: 'rgba(255,255,255,0.01)'
                        }}
                    >
                        <Paper
                            elevation={0}
                            sx={{
                                p: 5,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                bgcolor: 'transparent'
                            }}
                        >
                            <Box
                                sx={{
                                    p: 3,
                                    borderRadius: '50%',
                                    bgcolor: 'rgba(0, 230, 118, 0.1)',
                                    mb: 3,
                                    boxShadow: '0 0 30px rgba(0, 230, 118, 0.2)'
                                }}
                            >
                                <RocketLaunch sx={{ fontSize: 60, color: '#00e676' }} />
                            </Box>
                            <Typography variant="h4" color="white" gutterBottom fontWeight="bold">
                                Nenhuma Carteira Detectada
                            </Typography>
                            <Typography variant="body1" color="gray" sx={{ mb: 4, maxWidth: 400, textAlign: 'center' }}>
                                Seu painel de controle está pronto. Crie sua primeira carteira para começar a monitorar o mercado.
                            </Typography>
                            <Button
                                variant="contained"
                                size="large"
                                startIcon={<AddIcon />}
                                onClick={() => setOpen(true)}
                                sx={{ px: 5, py: 1.5, fontSize: '1.1rem' }}
                            >
                                Inicializar Sistema
                            </Button>
                        </Paper>
                    </Box>
                )}
            </Box>

            {/* MODAL */}
            <Dialog
                open={open}
                onClose={() => setOpen(false)}
                PaperProps={{
                    style: {
                        backgroundColor: '#111',
                        border: '1px solid #333',
                        minWidth: '400px'
                    }
                }}
            >
                <DialogTitle sx={{ color: 'white', borderBottom: '1px solid #222' }}>
                    Nova Carteira
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Nome da Identificação"
                        placeholder="Ex: Hold BTC 2025"
                        fullWidth
                        variant="outlined"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        sx={{
                            input: { color: 'white' },
                            label: { color: 'gray' },
                            '& .MuiOutlinedInput-root': {
                                bgcolor: '#050505',
                                '& fieldset': { borderColor: '#333' },
                                '&:hover fieldset': { borderColor: '#00e676' },
                            }
                        }}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 2, borderTop: '1px solid #222' }}>
                    <Button onClick={() => setOpen(false)} sx={{ color: 'gray' }}>Cancelar</Button>
                    <Button onClick={handleCreate} variant="contained">Confirmar</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}