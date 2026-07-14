'use client';

import * as React from 'react';
import Link from 'next/link';
import { Search, Store, Star, Mail, Phone, MapPin, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Seller {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  cnpj: string | null;
  category: string | null;
  rating: number;
  active: boolean;
  created_at: string;
}

interface SellersListProps {
  initialSellers: Seller[];
}

export function SellersList({ initialSellers }: SellersListProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState<string | 'all'>('all');

  const categories = React.useMemo(() => {
    const cats = new Set(initialSellers.map((s) => s.category).filter(Boolean));
    return Array.from(cats) as string[];
  }, [initialSellers]);

  const filteredSellers = React.useMemo(() => {
    return initialSellers.filter((seller) => {
      if (categoryFilter !== 'all' && seller.category !== categoryFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          seller.name.toLowerCase().includes(query) ||
          seller.email.toLowerCase().includes(query) ||
          seller.category?.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [initialSellers, categoryFilter, searchQuery]);

  const renderRating = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        <Star className="fill-badge-warning-solid-bg text-badge-warning-solid-bg h-4 w-4" />
        <span className="font-medium">{rating.toFixed(1)}</span>
      </div>
    );
  };

  return (
    <>
      {/* Search & Filters */}
      <div className="bg-card border-border mb-6 rounded-lg border p-4 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nome, email ou categoria..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-ring w-full rounded-lg border py-2 pr-4 pl-10 focus:ring-2 focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border-border bg-background text-foreground focus:ring-ring rounded-lg border px-4 py-2 focus:ring-2 focus:outline-none"
          >
            <option value="all">Todas categorias</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <Button disabled>
            <Plus className="mr-2 h-4 w-4" />
            Novo Vendedor
          </Button>
        </div>
      </div>

      {/* Sellers Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSellers.map((seller) => (
          <Link
            key={seller.id}
            href={`/vendedores/${seller.id}`}
            className="bg-card border-border hover:border-muted-foreground/50 rounded-xl border p-5 shadow-sm transition-all hover:shadow-md"
          >
            <div className="mb-4 flex items-start justify-between">
              <div className="bg-badge-warning-bg flex h-12 w-12 items-center justify-center rounded-lg">
                <Store className="text-badge-warning-solid-bg h-6 w-6" />
              </div>
              {renderRating(seller.rating)}
            </div>

            <h3 className="text-foreground mb-1 truncate font-semibold">{seller.name}</h3>
            {seller.category && (
              <Badge variant="default" strong={false} className="mb-3">
                {seller.category}
              </Badge>
            )}

            <div className="text-muted-foreground space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0" />
                <span className="truncate">{seller.email}</span>
              </div>
              {seller.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0" />
                  <span>{seller.phone}</span>
                </div>
              )}
              {seller.cnpj && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span>{seller.cnpj}</span>
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {filteredSellers.length === 0 && (
        <div className="bg-card border-border rounded-xl border p-12 text-center">
          <Store className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
          <p className="text-muted-foreground">Nenhum vendedor encontrado</p>
        </div>
      )}
    </>
  );
}
