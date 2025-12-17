export interface Asset {
    id: number;
    ticker: string;
    quantity: number;
    portfolio_id: number;
    current_price?: number; // Opcional pois vem calculado
    total_value?: number;   // Opcional pois vem calculado
}

export interface Portfolio {
    id: number;
    name: string;
    created_at: string;
    assets: Asset[];
    total_value?: number;
    insight?: string;
}

// Usado para criar uma nova carteira
export interface CreatePortfolioDTO {
    name: string;
}

// Usado para adicionar ativo
export interface AddAssetDTO {
    ticker: string;
    quantity: number;
}