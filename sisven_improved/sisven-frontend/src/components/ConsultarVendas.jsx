import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Search, Eye, Calendar } from 'lucide-react';

const ConsultarVendas = () => {
  const [vendas, setVendas] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [vendaSelecionada, setVendaSelecionada] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    carregarVendas();
  }, []);

  const carregarVendas = () => {
    // Dados mockados - substituir por chamada à API
    const dadosMock = [
      {
        idvenda: 1,
        cliente: 'João Silva',
        cpfcliente: '123.456.789-00',
        contato: '(11) 98765-4321',
        totalvenda: 4300.00,
        datavenda: '2025-10-03 14:30:00',
        vendedor: 'Maria Santos',
        itens: [
          { despro: 'Notebook Dell Inspiron', quantidade: 1, valorunitario: 3500.00 },
          { despro: 'Mouse Logitech', quantidade: 1, valorunitario: 450.00 },
          { despro: 'Teclado Mecânico', quantidade: 1, valorunitario: 350.00 }
        ]
      },
      {
        idvenda: 2,
        cliente: 'Maria Oliveira',
        cpfcliente: '987.654.321-00',
        contato: '(11) 91234-5678',
        totalvenda: 1200.00,
        datavenda: '2025-10-02 10:15:00',
        vendedor: 'Pedro Costa',
        itens: [
          { despro: 'Monitor LG 27"', quantidade: 1, valorunitario: 1200.00 }
        ]
      },
      {
        idvenda: 3,
        cliente: 'Carlos Santos',
        cpfcliente: '456.789.123-00',
        contato: '(11) 99876-5432',
        totalvenda: 1000.00,
        datavenda: '2025-10-01 16:45:00',
        vendedor: 'Maria Santos',
        itens: [
          { despro: 'Mouse Logitech', quantidade: 1, valorunitario: 450.00 },
          { despro: 'Webcam Logitech', quantidade: 1, valorunitario: 550.00 }
        ]
      }
    ];
    setVendas(dadosMock);
  };

  const formatarData = (dataString) => {
    const data = new Date(dataString);
    return data.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const verDetalhes = (venda) => {
    setVendaSelecionada(venda);
    setIsDialogOpen(true);
  };

  const vendasFiltradas = vendas.filter(v =>
    v.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.cpfcliente.includes(searchTerm) ||
    v.idvenda.toString().includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Consultar Vendas</h1>
        <p className="text-gray-600 mt-2">Visualize o histórico de vendas realizadas</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Histórico de Vendas</CardTitle>
              <CardDescription>Total: {vendas.length} venda(s) registrada(s)</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <Input
                placeholder="Buscar por cliente, CPF ou ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>CPF</TableHead>
                <TableHead>Data/Hora</TableHead>
                <TableHead>Vendedor</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vendasFiltradas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                    Nenhuma venda encontrada
                  </TableCell>
                </TableRow>
              ) : (
                vendasFiltradas.map((venda) => (
                  <TableRow key={venda.idvenda}>
                    <TableCell className="font-medium">#{venda.idvenda}</TableCell>
                    <TableCell>{venda.cliente}</TableCell>
                    <TableCell>{venda.cpfcliente}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Calendar size={14} className="text-gray-400" />
                        <span className="text-sm">{formatarData(venda.datavenda)}</span>
                      </div>
                    </TableCell>
                    <TableCell>{venda.vendedor}</TableCell>
                    <TableCell>
                      <span className="font-bold text-green-600">
                        R$ {venda.totalvenda.toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => verDetalhes(venda)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Detalhes
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog de Detalhes */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalhes da Venda #{vendaSelecionada?.idvenda}</DialogTitle>
            <DialogDescription>
              Informações completas da venda
            </DialogDescription>
          </DialogHeader>
          
          {vendaSelecionada && (
            <div className="space-y-6">
              {/* Informações do Cliente */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Informações do Cliente</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Nome</p>
                      <p className="font-medium">{vendaSelecionada.cliente}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">CPF</p>
                      <p className="font-medium">{vendaSelecionada.cpfcliente}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Contato</p>
                      <p className="font-medium">{vendaSelecionada.contato || 'Não informado'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Data/Hora</p>
                      <p className="font-medium">{formatarData(vendaSelecionada.datavenda)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Informações da Venda */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Informações da Venda</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Vendedor</p>
                      <p className="font-medium">{vendaSelecionada.vendedor}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total de Itens</p>
                      <p className="font-medium">{vendaSelecionada.itens.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Itens da Venda */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Itens da Venda</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produto</TableHead>
                        <TableHead className="text-center">Qtd</TableHead>
                        <TableHead className="text-right">Valor Unit.</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {vendaSelecionada.itens.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>{item.despro}</TableCell>
                          <TableCell className="text-center">{item.quantidade}</TableCell>
                          <TableCell className="text-right">
                            R$ {item.valorunitario.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            R$ {(item.quantidade * item.valorunitario).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-gray-50">
                        <TableCell colSpan={3} className="text-right font-bold">
                          TOTAL:
                        </TableCell>
                        <TableCell className="text-right font-bold text-green-600 text-lg">
                          R$ {vendaSelecionada.totalvenda.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <div className="flex justify-end">
                <Button onClick={() => setIsDialogOpen(false)}>
                  Fechar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total de Vendas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{vendas.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Faturamento Total</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              R$ {vendas.reduce((sum, v) => sum + v.totalvenda, 0).toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Ticket Médio</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-600">
              R$ {vendas.length > 0 
                ? (vendas.reduce((sum, v) => sum + v.totalvenda, 0) / vendas.length).toFixed(2)
                : '0.00'
              }
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ConsultarVendas;
