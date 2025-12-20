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

    // Pegar detalhes de uma carteira
    getById: async (id: number) => {
        const response = await api.get<Portfolio>(`/portfolios/${id}`);
        return response.data;
    },

    // Criar carteira
    create: async (data: CreatePortfolioDTO) => {
        const response = await api.post<Portfolio>('/portfolios/', data);
        return response.data;
    },

    update: async (id: number, name: string) => {
        const response = await api.put<Portfolio>(`/portfolios/${id}`, { name });
        return response.data;
    },

    // ✅ NOVO: Deletar Carteira inteira
    delete: async (id: number) => {
        await api.delete(`/portfolios/${id}`);
    },

    // Adicionar ativo
    addAsset: async (portfolioId: number, data: AddAssetDTO) => {
        const response = await api.post<Asset>(`/portfolios/${portfolioId}/assets`, data);
        return response.data;
    },

    // Vender ativo
    sellAsset: async (assetId: number, quantity: number) => {
        const response = await api.post(`/assets/${assetId}/sell`, { quantity });
        return response.data;
    },
    
    // Buscar preço de mercado (API externa via backend)
    getMarketPrice: async (ticker: string) => {
        const response = await api.get(`/market/${ticker}`);
        return response.data;
    }
};

export default api;
