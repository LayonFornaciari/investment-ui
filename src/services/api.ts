import axios from 'axios';
import type { Portfolio, CreatePortfolioDTO, AddAssetDTO, Asset } from '../types';

// Configura a URL base do seu Backend Python
const api = axios.create({
    baseURL: 'http://localhost:8000',
});

export const PortfolioService = {
    // Listar todas as carteiras
    getAll: async () => {
        const response = await api.get<Portfolio[]>('/portfolios/');
        return response.data;
    },

    // Pegar detalhes de uma carteira (com insights)
    getById: async (id: number) => {
        const response = await api.get<Portfolio>(`/portfolios/${id}`);
        return response.data;
    },

    // Criar carteira
    create: async (data: CreatePortfolioDTO) => {
        const response = await api.post<Portfolio>('/portfolios/', data);
        return response.data;
    },

    // Adicionar ativo
    addAsset: async (portfolioId: number, data: AddAssetDTO) => {
        const response = await api.post<Asset>(`/portfolios/${portfolioId}/assets`, data);
        return response.data;
    },

    // Editar ativo (PUT) - Obrigatório
    updateAsset: async (assetId: number, quantity: number) => {
        const response = await api.put<Asset>(`/assets/${assetId}`, { quantity }); // Note que enviamos só quantity, mas o back aceita ticker tbm
        return response.data;
    },

    // Deletar ativo
    deleteAsset: async (assetId: number) => {
        await api.delete(`/assets/${assetId}`);
    },
    
    // Buscar preço de mercado (API externa via backend)
    getMarketPrice: async (ticker: string) => {
        const response = await api.get(`/market/${ticker}`);
        return response.data;
    }
};

export default api;
