// OMS Types

export type OrderStatus =
  | 'nao_iniciado'
  | 'em_andamento'
  | 'confirmado'
  | 'em_rota'
  | 'entregue'
  | 'cancelado';

export interface Client {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  cidade: string;
  status: 'ativo' | 'inativo';
  createdAt: string;
}

export interface Seller {
  id: string;
  nome: string;
  cnpj: string;
  cidade: string;
  produtosAtivos: number;
  status: 'ativo' | 'inativo';
  createdAt: string;
}

export interface Product {
  id: string;
  nome: string;
  categoria: string;
  precoBase: number;
  vendedores: string[];
  status: 'ativo' | 'inativo';
  createdAt: string;
}

export interface Operator {
  id: string;
  nome: string;
  initials: string;
  avatar?: string;
}

export interface OrderProduct {
  id: string;
  nome: string;
  quantidade: number;
  precoUnitario: number;
}

export interface Order {
  id: string;
  cliente: Client;
  vendedor: Seller;
  operador: Operator;
  produtos: OrderProduct[];
  status: OrderStatus;
  valor: number;
  dataEntrega: string;
  createdAt: string;
  updatedAt: string;
  historico: OrderHistoryItem[];
}

export interface OrderHistoryItem {
  id: string;
  status: OrderStatus;
  operador: Operator;
  timestamp: string;
  observacao?: string;
}

export const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; variant: 'default' | 'info' | 'caution' | 'warning' | 'success' | 'critical' }
> = {
  nao_iniciado: { label: 'Não iniciado', variant: 'default' },
  em_andamento: { label: 'Em andamento', variant: 'caution' },
  confirmado: { label: 'Confirmado', variant: 'info' },
  em_rota: { label: 'Em rota', variant: 'warning' },
  entregue: { label: 'Entregue', variant: 'success' },
  cancelado: { label: 'Cancelado', variant: 'critical' },
};

export const ORDER_STATUSES: OrderStatus[] = [
  'nao_iniciado',
  'em_andamento',
  'confirmado',
  'em_rota',
  'entregue',
  'cancelado',
];
