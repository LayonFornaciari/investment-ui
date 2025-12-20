import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Grid, Card, CardContent,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Chip, CircularProgress
} from '@mui/material';
import {
  ArrowBack, Add as AddIcon, Remove as RemoveIcon,
  TipsAndUpdates, MonetizationOn, ShowChart
} from '@mui/icons-material';

import { PortfolioService } from '../services/api';
import type { Portfolio } from '../types';

export default function PortfolioDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [openBuy, setOpenBuy] = useState(false);
  const [openSell, setOpenSell] = useState(false);
  
  const [ticker, setTicker] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedAssetId, setSelectedAssetId] = useState<number | null>(null);
  const [maxQuantity, setMaxQuantity] = useState(0);

  const [lockTicker, setLockTicker] = useState(false);
  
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
  
  const handleOpenAdd = () => {
    setTicker('');
    setQuantity(1);
    setMarketPrice(null);
    setLockTicker(false);
    setOpenBuy(true);
  }

  const handleOpenBuyMore = (assetTicker: string) => {
    setTicker(assetTicker);
    setQuantity(1);
    setMarketPrice(null);
    setLockTicker(true);
    setOpenBuy(true);
    fetchPrice(assetTicker);
  }
  
  const handleOpenSell = (assetId: number, assetTicker: string, currentQty: number) => {
    setSelectedAssetId(assetId);
    setTicker(assetTicker);
    setMaxQuantity(currentQty);
    setQuantity(1);
    setMarketPrice(null);
    setOpenSell(true);
    fetchPrice(assetTicker);
  }

  const handleConfirmBuy = async () => {
    if (!id || !ticker) return;
    try {
      await PortfolioService.addAsset(Number(id), {
        ticker: ticker.toUpperCase(),
        quantity: Number(quantity)
      });
      setOpenBuy(false);
      loadData();
    } catch (error) {
      alert("Erro ao comprar");
    }
  };

  const handleConfirmSell = async () => {
    if (!selectedAssetId) return;
    try {
      await PortfolioService.sellAsset(selectedAssetId, Number(quantity));
      setOpenSell(false);
      loadData();
    } catch (error) {
      alert("Erro ao vender: Verifique a quantidade.");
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
      setPriceError("Indisponível");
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

        {/* HEADER */}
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

          {/* INSIGHT */}
          <Grid size={{ xs: 12 }}>
            <Card sx={{
              background: 'linear-gradient(90deg, #1a1a1a 0%, #0d0d0d 100%)',
              borderLeft: '5px solid #ffd700',
              boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
            }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TipsAndUpdates sx={{ color: '#ffd700', fontSize: 40 }} />
                <Box>
                  <Typography variant="h6" sx={{ color: '#ffd700', textTransform: 'uppercase', fontSize: '0.9rem', letterSpacing: 1 }}>
                    Análise do Sistema
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#fff', fontSize: '1.1rem' }}>
                    {portfolio.insight || "Aguardando dados..."}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* LISTA DE ATIVOS */}
          <Grid size={{ xs: 12 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h5" sx={{ color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
                <ShowChart sx={{ color: '#00e676' }} /> Ativos na Carteira
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenAdd}>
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
                        <TableCell align="right" sx={{ color: 'white' }}>{asset.quantity}</TableCell>
                        <TableCell align="right" sx={{ color: 'white' }}>$ {asset.current_price?.toFixed(2)}</TableCell>
                        <TableCell align="right" sx={{ color: 'white', fontWeight: 'bold' }}>
                          $ {asset.total_value?.toFixed(2)}
                        </TableCell>
                        <TableCell align="center">

                          {/* BOTÃO COMPRAR MAIS*/}
                          <IconButton
                              color="success"
                              size="small"
                              onClick={() => handleOpenBuyMore(asset.ticker)}
                              sx={{ border: '1px solid #1b5e20', mr: 1 }}
                          >
                            <AddIcon />
                          </IconButton>

                          {/* BOTÃO VENDER */}
                          <IconButton
                              onClick={() => handleOpenSell(asset.id, asset.ticker, asset.quantity)}
                              color="error"
                              size="small"
                              sx={{ border: '1px solid #b71c1c' }}
                          >
                            <RemoveIcon />
                          </IconButton>

                        </TableCell>
                      </TableRow>
                  )) : (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ color: 'gray', py: 5 }}>
                          Nenhum ativo encontrado.
                        </TableCell>
                      </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
        </Grid>

        {/* MODAL DE COMPRA */}
        <Dialog
            open={openBuy}
            onClose={() => setOpenBuy(false)}
            PaperProps={{ style: { backgroundColor: '#111', border: '1px solid #333', minWidth: 350 } }}
        >
          <DialogTitle sx={{ color: 'white' }}>
            {lockTicker ? `Comprar mais ${ticker}` : 'Comprar Novo Ativo'}
          </DialogTitle>
          <DialogContent sx={{ mt: 1 }}>
            <TextField
                autoFocus={!lockTicker}
                margin="dense"
                label="Ticker"
                fullWidth
                variant="outlined"
                value={ticker}
                disabled={lockTicker}
                onChange={(e) => {
                  const value = e.target.value.toUpperCase();
                  setTicker(value);
                  fetchPrice(value);
                }}
                sx={{ mb: 2, input: { color: 'white' }, label: { color: 'gray' }, '& .MuiOutlinedInput-root fieldset': { borderColor: '#333' } }}
            />
            <TextField
                margin="dense" label="Quantidade" type="number" fullWidth variant="outlined"
                value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}
                sx={{ input: { color: 'white' }, label: { color: 'gray' }, '& .MuiOutlinedInput-root fieldset': { borderColor: '#333' } }}
            />
            
            {priceError && (
                <Typography color="error" variant="caption" sx={{ mt: 1, display: 'block' }}>
                  {priceError}
                </Typography>
            )}
            
            {marketPrice && !loadingPrice && (
                <Box mt={3} p={2} border="1px solid #333" borderRadius={2} bgcolor="rgba(0, 230, 118, 0.05)">
                  <Typography color="gray" variant="caption">Cotação Atual</Typography>
                  <Typography color="#00e676" variant="h6">$ {marketPrice.toFixed(2)}</Typography>
                  <Typography color="white" fontWeight="bold" mt={1}>
                    Total: $ {(marketPrice * quantity).toFixed(2)}
                  </Typography>
                </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenBuy(false)} sx={{ color: 'gray' }}>Cancelar</Button>
            <Button onClick={handleConfirmBuy} variant="contained" disabled={!marketPrice}>Confirmar Compra</Button>
          </DialogActions>
        </Dialog>

        {/* MODAL DE VENDA */}
        <Dialog
            open={openSell}
            onClose={() => setOpenSell(false)}
            PaperProps={{ style: { backgroundColor: '#111', border: '1px solid #333', minWidth: 350 } }}
        >
          <DialogTitle sx={{ color: '#ff5252' }}>
            Vender {ticker}
          </DialogTitle>
          <DialogContent sx={{ mt: 1 }}>
            <Typography variant="body2" color="gray" mb={2}>
              Você possui: <strong>{maxQuantity} ações</strong>
            </Typography>

            <TextField
                autoFocus
                margin="dense" label="Quantidade para Venda" type="number" fullWidth variant="outlined"
                value={quantity}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  // Não deixa vender mais do que tem
                  if(val <= maxQuantity) setQuantity(val);
                }}
                inputProps={{ max: maxQuantity, min: 1 }}
                sx={{ input: { color: 'white' }, label: { color: 'gray' }, '& .MuiOutlinedInput-root fieldset': { borderColor: '#333' } }}
            />

            {priceError && (
                <Typography color="error" variant="caption" sx={{ mt: 1, display: 'block' }}>
                  Erro ao buscar cotação: {priceError}
                </Typography>
            )}
            
            {marketPrice && !loadingPrice && (
                <Box mt={3} p={2} border="1px solid #333" borderRadius={2} bgcolor="rgba(255, 82, 82, 0.05)">
                  <Typography color="gray" variant="caption">Valor de Venda (Estimado)</Typography>
                  <Typography color="#ff5252" variant="h6">$ {marketPrice.toFixed(2)}</Typography>
                  <Typography color="white" fontWeight="bold" mt={1}>
                    Você receberá: $ {(marketPrice * quantity).toFixed(2)}
                  </Typography>
                </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenSell(false)} sx={{ color: 'gray' }}>Cancelar</Button>
            <Button
                onClick={handleConfirmSell}
                variant="contained"
                color="error" // Botão vermelho para venda
                disabled={!marketPrice || quantity <= 0}
            >
              Confirmar Venda
            </Button>
          </DialogActions>
        </Dialog>

      </Box>
  );
}