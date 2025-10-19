import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Users, Package, ShoppingCart, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';

const DashboardHome = () => {
  const [stats, setStats] = useState({
    totalFuncionarios: 0,
    totalProdutos: 0,
    totalVendas: 0,
    vendasMes: 0,
    produtosBaixoEstoque: 0,
    faturamentoTotal: 0
  });

  useEffect(() => {
    // Aqui você faria a chamada à API para buscar as estatísticas
    // Por enquanto, vamos usar dados mockados
    setStats({
      totalFuncionarios: 12,
      totalProdutos: 45,
      totalVendas: 128,
      vendasMes: 23,
      produtosBaixoEstoque: 5,
      faturamentoTotal: 45678.90
    });
  }, []);

  const statCards = [
    {
      title: 'Total de Funcionários',
      value: stats.totalFuncionarios,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Total de Produtos',
      value: stats.totalProdutos,
      icon: Package,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Total de Vendas',
      value: stats.totalVendas,
      icon: ShoppingCart,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Vendas do Mês',
      value: stats.vendasMes,
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Faturamento Total',
      value: `R$ ${stats.faturamentoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50'
    },
    {
      title: 'Produtos em Baixo Estoque',
      value: stats.produtosBaixoEstoque,
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600 mt-2">Bem-vindo ao Sistema de Vendas SISVEN</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Vendas Recentes</CardTitle>
            <CardDescription>Últimas 5 vendas realizadas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="flex items-center justify-between border-b pb-3">
                  <div>
                    <p className="font-medium text-gray-800">Venda #{item}</p>
                    <p className="text-sm text-gray-500">Cliente Exemplo {item}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">R$ {(Math.random() * 1000).toFixed(2)}</p>
                    <p className="text-xs text-gray-500">Hoje</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Produtos Mais Vendidos</CardTitle>
            <CardDescription>Top 5 produtos do mês</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['Produto A', 'Produto B', 'Produto C', 'Produto D', 'Produto E'].map((produto, index) => (
                <div key={index} className="flex items-center justify-between border-b pb-3">
                  <div>
                    <p className="font-medium text-gray-800">{produto}</p>
                    <p className="text-sm text-gray-500">{Math.floor(Math.random() * 50)} unidades vendidas</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-600">R$ {(Math.random() * 500).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {stats.produtosBaixoEstoque > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800 flex items-center space-x-2">
              <AlertCircle size={20} />
              <span>Alerta de Estoque</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-700">
              Existem {stats.produtosBaixoEstoque} produto(s) com estoque baixo. 
              Acesse a seção de Produtos para verificar.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DashboardHome;
