import { useEffect, useState } from 'react';
import {
    Typography, Card, CardContent, CardActionArea, Button, Dialog, DialogTitle,
    DialogContent, TextField, DialogActions, AppBar, Toolbar, Box, Chip, Paper, IconButton,
    DialogContentText
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {
    Add as AddIcon, RocketLaunch, AccountBalanceWallet,
    Edit as EditIcon, Delete as DeleteIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { PortfolioService } from '../services/api';
import type { Portfolio } from '../types';

export default function Dashboard() {
    const navigate = useNavigate();
    const [portfolios, setPortfolios] = useState<Portfolio[]>([]);

    // Estados do Modal de Criação/Edição
    const [open, setOpen] = useState(false);
    const [portfolioName, setPortfolioName] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);

    // Estados do Modal de Exclusão
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [portfolioToDelete, setPortfolioToDelete] = useState<number | null>(null);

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

    // Handlers de Criação/Edição
    const handleOpenCreate = () => {
        setEditingId(null);
        setPortfolioName('');
        setOpen(true);
    };

    const handleOpenEdit = (id: number, currentName: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingId(id);
        setPortfolioName(currentName);
        setOpen(true);
    };

    const handleSave = async () => {
        if (!portfolioName) return;
        try {
            if (editingId) {
                await PortfolioService.update(editingId, portfolioName);
            } else {
                await PortfolioService.create({ name: portfolioName });
            }
            setOpen(false);
            setPortfolioName('');
            setEditingId(null);
            loadPortfolios();
        } catch (error) {
            alert("Erro ao salvar");
        }
    };

    // Handlers de Exclusão
    
    const handleClickOpenDelete = (id: number, e: React.MouseEvent) => {
        e.stopPropagation();
        setPortfolioToDelete(id);
        setOpenDeleteDialog(true);
    };
    
    const handleCloseDelete = () => {
        setOpenDeleteDialog(false);
        setPortfolioToDelete(null);
    };
    
    const confirmDelete = async () => {
        if (portfolioToDelete !== null) {
            try {
                await PortfolioService.delete(portfolioToDelete);
                loadPortfolios();
            } catch (error) {
                console.error("Erro ao excluir carteira", error);
                alert("Erro ao excluir carteira");
            }
        }
        handleCloseDelete();
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100%' }}>
            {/* BARRA SUPERIOR */}
            <AppBar position="static" sx={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #333' }}>
                <Toolbar sx={{ px: 5 }}>
                    <RocketLaunch sx={{ mr: 2, color: 'primary.main', fontSize: 30 }} />
                    <Typography variant="h5" component="div" sx={{ flexGrow: 1, fontWeight: 'bold', letterSpacing: 2 }}>
                        Fin<span style={{ color: '#00e676' }}>Sight</span>
                    </Typography>
                    <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate} sx={{ px: 4 }}>
                        Nova Carteira
                    </Button>
                </Toolbar>
            </AppBar>

            {/* ÁREA DE CONTEÚDO */}
            <Box sx={{ flexGrow: 1, p: 5, overflow: 'auto' }}>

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

                {portfolios.length > 0 ? (
                    <Grid container spacing={4}>
                        {portfolios.map((portfolio) => (
                            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={portfolio.id}>
                                <Card sx={{
                                    height: '100%',
                                    background: 'linear-gradient(145deg, #111 0%, #0a0a0a 100%)',
                                    border: '1px solid #222',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        transform: 'translateY(-5px)',
                                        borderColor: '#00e676',
                                        boxShadow: '0 5px 15px rgba(0, 230, 118, 0.1)'
                                    },
                                    position: 'relative'
                                }}>

                                    <CardActionArea onClick={() => navigate(`/portfolio/${portfolio.id}`)} sx={{ height: '100%', p: 2 }}>
                                        <CardContent>
                                            {/* CABEÇALHO DO CARD*/}
                                            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                                                <Box p={1.5} borderRadius={2} bgcolor="rgba(255,255,255,0.05)">
                                                    <AccountBalanceWallet sx={{ color: '#00e676', fontSize: 30 }} />
                                                </Box>

                                                <Chip
                                                    label={`$ ${(portfolio.total_value || 0).toFixed(2)}`}
                                                    variant="outlined"
                                                    sx={{
                                                        fontWeight: 'bold',
                                                        borderRadius: 1,
                                                        borderColor: portfolio.total_value && portfolio.total_value > 0 ? '#00e676' : '#333',
                                                        color: portfolio.total_value && portfolio.total_value > 0 ? '#00e676' : '#666',
                                                        bgcolor: portfolio.total_value && portfolio.total_value > 0 ? 'rgba(0, 230, 118, 0.05)' : 'transparent'
                                                    }}
                                                />
                                            </Box>

                                            {/* Botões de Ação */}
                                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                                <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'white', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {portfolio.name}
                                                </Typography>

                                                <Box display="flex" gap={1}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={(e) => handleOpenEdit(portfolio.id, portfolio.name, e)}
                                                        sx={{ color: '#2196f3', bgcolor: 'rgba(33, 150, 243, 0.1)', '&:hover': { bgcolor: 'rgba(33, 150, 243, 0.2)' } }}
                                                    >
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                    
                                                    <IconButton
                                                        size="small"
                                                        onClick={(e) => handleClickOpenDelete(portfolio.id, e)}
                                                        sx={{ color: '#f44336', bgcolor: 'rgba(244, 67, 54, 0.1)', '&:hover': { bgcolor: 'rgba(244, 67, 54, 0.2)' } }}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Box>
                                            </Box>

                                            {/* RODAPÉ DO CARD */}
                                            <Box sx={{ mt: 3, pt: 2, borderTop: '1px dashed #333', display: 'flex', justifyContent: 'space-between' }}>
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
                    <Box sx={{ height: '60vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', border: '2px dashed #333', borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.01)' }}>
                        <Paper elevation={0} sx={{ p: 5, display: 'flex', flexDirection: 'column', alignItems: 'center', bgcolor: 'transparent' }}>
                            <Box sx={{ p: 3, borderRadius: '50%', bgcolor: 'rgba(0, 230, 118, 0.1)', mb: 3, boxShadow: '0 0 30px rgba(0, 230, 118, 0.2)' }}>
                                <RocketLaunch sx={{ fontSize: 60, color: '#00e676' }} />
                            </Box>
                            <Typography variant="h4" color="white" gutterBottom fontWeight="bold">Nenhuma Carteira Detectada</Typography>
                            <Typography variant="body1" color="gray" sx={{ mb: 4, maxWidth: 400, textAlign: 'center' }}>Seu painel de controle está pronto.</Typography>
                            <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={handleOpenCreate} sx={{ px: 5, py: 1.5, fontSize: '1.1rem' }}>Inicializar Sistema</Button>
                        </Paper>
                    </Box>
                )}
            </Box>

            {/* MODAL DE CRIAÇÃO/EDIÇÃO */}
            <Dialog open={open} onClose={() => setOpen(false)} PaperProps={{ style: { backgroundColor: '#111', border: '1px solid #333', minWidth: '400px' } }}>
                <DialogTitle sx={{ color: 'white', borderBottom: '1px solid #222' }}>
                    {editingId ? 'Editar Carteira' : 'Nova Carteira'}
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Nome da Identificação"
                        placeholder="Ex: Hold BTC 2025"
                        fullWidth
                        variant="outlined"
                        value={portfolioName}
                        onChange={(e) => setPortfolioName(e.target.value)}
                        sx={{
                            input: { color: 'white' },
                            label: { color: 'white' },
                            '& .MuiInputLabel-root.Mui-focused': { color: '#00e676' },
                            '& .MuiOutlinedInput-root': {
                                bgcolor: '#050505',
                                '& fieldset': { borderColor: '#333' },
                                '&:hover fieldset': { borderColor: '#555' },
                                '&.Mui-focused fieldset': { borderColor: '#00e676' }
                            }
                        }}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 2, borderTop: '1px solid #222' }}>
                    <Button onClick={() => setOpen(false)} sx={{ color: 'gray' }}>Cancelar</Button>
                    <Button onClick={handleSave} variant="contained">
                        {editingId ? 'Salvar Alteração' : 'Confirmar'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* [NOVO] MODAL DE CONFIRMAÇÃO DE EXCLUSÃO */}
            <Dialog
                open={openDeleteDialog}
                onClose={handleCloseDelete}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
                PaperProps={{
                    style: {
                        backgroundColor: '#1e1e1e', // Fundo escuro
                        color: 'white',
                        border: '1px solid #333'
                    },
                }}
            >
                <DialogTitle id="alert-dialog-title" sx={{ color: '#ff5252' }}>
                    {"Excluir Carteira?"}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description" sx={{ color: '#ccc' }}>
                        Tem certeza que deseja excluir esta carteira e todos os seus ativos?
                        <br /><br />
                        <strong>Essa ação não pode ser desfeita.</strong>
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDelete} sx={{ color: '#ccc' }}>
                        Cancelar
                    </Button>
                    <Button
                        onClick={confirmDelete}
                        variant="contained"
                        color="error"
                        autoFocus
                    >
                        Sim, Excluir
                    </Button>
                </DialogActions>
            </Dialog>

        </Box>
    );
}