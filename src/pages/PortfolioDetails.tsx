import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, Typography, Button, Grid, Card, CardContent, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Paper, IconButton, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Chip, CircularProgress 
} from '@mui/material';
import { 
  ArrowBack, Add as AddIcon, Delete as DeleteIcon, 
  TipsAndUpdates, MonetizationOn, ShowChart 
} from '@mui/icons-material';

import { PortfolioService } from '../services/api';
import type { Portfolio } from '../types';

export default function PortfolioDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  
  // Form States
  const [ticker, setTicker] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [editingAssetId, setEditingAssetId] = useState<number | null>(null);
  const [editingQuantity, setEditingQuantity] = useState<number>(0);

  const [marketPrice, setMarketPrice] = useState<number | null>(null);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);
  
  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await PortfolioService.getById(Number(id));
      setPortfolio(data);
    } catch (error) {
      console.error("Erro ao carregar detalhes", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAsset = async () => {
    if (!id || !ticker) return;
    try {
      await PortfolioService.addAsset(Number(id), { 
        ticker: ticker.toUpperCase(), 
        quantity: Number(quantity) 
      });
      setOpen(false);
      setTicker('');
      setQuantity(1);
      setMarketPrice(null); // Resetar preço
      loadData(); // Recarrega para pegar preço atualizado e novo insight
    } catch (error) {
      alert("Erro ao adicionar ativo (Verifique o Ticker)");
    }
  };

  const handleDeleteAsset = async (assetId: number) => {
    if(!confirm("Vender este ativo?")) return;
    try {
      await PortfolioService.deleteAsset(assetId);
      loadData();
    } catch (error) {
      alert("Erro ao deletar");
    }
  };

  const startEdit = (assetId: number, currentQty: number) => {
    setEditingAssetId(assetId);
    setEditingQuantity(currentQty);
  };

  const cancelEdit = () => {
    setEditingAssetId(null);
    setEditingQuantity(0);
  };

  const saveEdit = async (assetId: number) => {
    try {
      await PortfolioService.updateAsset(assetId, editingQuantity);
      cancelEdit();
      loadData(); // 🔥 Recalcula tudo (preço, total, insight)
    } catch (error) {
      alert("Erro ao atualizar quantidade");
    }
  };

  const fetchPrice = async (tickerVal: string) => {
    if (!tickerVal || tickerVal.length < 3) return;

    setLoadingPrice(true);
    setPriceError(null);

    try {
      const data = await PortfolioService.getMarketPrice(tickerVal);
      setMarketPrice(data.price);
    } catch {
      setMarketPrice(null);
      setPriceError("Ticker inválido ou indisponível");
    } finally {
      setLoadingPrice(false);
    }
  };

  if (loading) return (
    <Box sx={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <CircularProgress color="primary" />
    </Box>
  );

  if (!portfolio) return <Typography>Carteira não encontrada</Typography>;

  return (
    <Box sx={{ minHeight: '100vh', p: 4, display: 'flex', flexDirection: 'column' }}>
      
      {/* 1. HEADER E NAVEGAÇÃO */}
      <Box mb={4} display="flex" alignItems="center">
        <IconButton onClick={() => navigate('/')} sx={{ mr: 2, border: '1px solid #333' }}>
          <ArrowBack sx={{ color: 'white' }} />
        </IconButton>
        <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold', flexGrow: 1 }}>
          {portfolio.name}
        </Typography>
        <Chip 
          icon={<MonetizationOn />} 
          label={`$ ${portfolio.total_value?.toFixed(2)}`} 
          color="success" 
          variant="filled"
          sx={{ fontSize: '1.2rem', p: 2, fontWeight: 'bold' }} 
        />
      </Box>

      <Grid container spacing={4}>
        
        {/* 2. O ORÁCULO (INSIGHT IA) */}
        <Grid size={{ xs: 12 }}>
          <Card sx={{ 
              background: 'linear-gradient(90deg, #1a1a1a 0%, #0d0d0d 100%)', 
              borderLeft: '5px solid #ffd700', // Dourado
              boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
          }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <TipsAndUpdates sx={{ color: '#ffd700', fontSize: 40 }} />
              <Box>
                <Typography variant="h6" sx={{ color: '#ffd700', textTransform: 'uppercase', fontSize: '0.9rem', letterSpacing: 1 }}>
                  Análise do Sistema
                </Typography>
                <Typography variant="body1" sx={{ color: '#fff', fontSize: '1.1rem' }}>
                  {portfolio.insight || "Aguardando dados para gerar insights..."}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* 3. LISTA DE ATIVOS */}
        <Grid size={{ xs: 12 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h5" sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
              <ShowChart sx={{ color: '#00e676' }} /> Ativos na Carteira
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
              Comprar Ativo
            </Button>
          </Box>

          <TableContainer component={Paper} sx={{ bgcolor: '#111', border: '1px solid #333' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#000' }}>
                  <TableCell sx={{ color: 'gray' }}>TICKER</TableCell>
                  <TableCell sx={{ color: 'gray' }} align="right">QTD</TableCell>
                  <TableCell sx={{ color: 'gray' }} align="right">PREÇO (USD)</TableCell>
                  <TableCell sx={{ color: 'gray' }} align="right">TOTAL</TableCell>
                  <TableCell sx={{ color: 'gray' }} align="center">AÇÕES</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {portfolio.assets.length > 0 ? portfolio.assets.map((asset) => (
                  <TableRow key={asset.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell component="th" scope="row" sx={{ color: '#00e676', fontWeight: 'bold' }}>
                      {asset.ticker}
                    </TableCell>
                    <TableCell align="right" sx={{ color: 'white' }}>
                      {editingAssetId === asset.id ? (
                          <TextField
                              type="number"
                              size="small"
                              value={editingQuantity}
                              onChange={(e) => setEditingQuantity(Number(e.target.value))}
                              sx={{
                                width: 80,
                                input: { color: 'white', textAlign: 'center' }
                              }}
                          />
                      ) : (
                          asset.quantity
                      )}
                    </TableCell>
                    <TableCell align="right" sx={{ color: 'white' }}>$ {asset.current_price?.toFixed(2)}</TableCell>
                    <TableCell align="right" sx={{ color: 'white', fontWeight: 'bold' }}>
                      $ {asset.total_value?.toFixed(2)}
                    </TableCell>
                    <TableCell align="center">
                      {editingAssetId === asset.id ? (
                          <>
                            <IconButton
                                color="success"
                                size="small"
                                onClick={() => saveEdit(asset.id)}
                            >
                              ✔
                            </IconButton>
                            <IconButton
                                color="warning"
                                size="small"
                                onClick={cancelEdit}
                            >
                              ✖
                            </IconButton>
                          </>
                      ) : (
                          <>
                            <IconButton
                                size="small"
                                onClick={() => startEdit(asset.id, asset.quantity)}
                            >
                              ✏️
                            </IconButton>
                            <IconButton
                                onClick={() => handleDeleteAsset(asset.id)}
                                color="error"
                                size="small"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </>
                      )}
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ color: 'gray', py: 5 }}>
                      Nenhum ativo encontrado. Adicione um para ver a mágica acontecer.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>

      </Grid>

      {/* MODAL DE ADICIONAR */}
      <Dialog 
        open={open} 
        onClose={() => setOpen(false)}
        PaperProps={{ style: { backgroundColor: '#111', border: '1px solid #333', minWidth: 350 } }}
      >
        <DialogTitle sx={{ color: 'white' }}>Comprar Novo Ativo</DialogTitle>
        <DialogContent sx={{ mt: 1 }}>
          <TextField
              autoFocus
              margin="dense"
              label="Ticker (ex: AAPL, IBM)"
              fullWidth
              variant="outlined"
              value={ticker}
              onChange={(e) => {
                const value = e.target.value.toUpperCase();
                setTicker(value);
                fetchPrice(value);
              }}
              sx={{
                mb: 2,
                input: { color: 'white' },
                label: { color: 'gray' },
                '& .MuiOutlinedInput-root fieldset': { borderColor: '#333' }
              }}
          />
          <TextField
            margin="dense"
            label="Quantidade"
            type="number"
            fullWidth
            variant="outlined"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            sx={{ 
                input: { color: 'white' },
                label: { color: 'gray' },
                '& .MuiOutlinedInput-root fieldset': { borderColor: '#333' }
            }}
          />

          {loadingPrice && (
              <Box mt={2} display="flex" alignItems="center" gap={1}>
                <CircularProgress size={18} />
                <Typography color="gray">Buscando preço...</Typography>
              </Box>
          )}

          {priceError && (
              <Typography mt={2} color="error">
                {priceError}
              </Typography>
          )}

          {marketPrice && !loadingPrice && (
              <Box mt={3} p={2} border="1px solid #333" borderRadius={2}>
                <Typography color="gray">
                  Preço atual: <strong>$ {marketPrice.toFixed(2)}</strong>
                </Typography>
                <Typography color="white" fontWeight="bold" mt={1}>
                  Total da compra: $ {(marketPrice * quantity).toFixed(2)}
                </Typography>
              </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)} sx={{ color: 'gray' }}>Cancelar</Button>
          <Button
              onClick={handleAddAsset}
              variant="contained"
              disabled={!marketPrice || loadingPrice}
          >
            Confirmar Ordem
          </Button>

        </DialogActions>
      </Dialog>
    </Box>
  );
}