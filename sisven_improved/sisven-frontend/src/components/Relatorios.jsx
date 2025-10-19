import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx';
import { BarChart3, TrendingUp, Package, FileText } from 'lucide-react';

const Relatorios = () => {
  const [mesAno, setMesAno] = useState('');
  const [vendedor, setVendedor] = useState('');

  const relatorioVendasMensais = [
    { mes: 'Janeiro/2025', totalVendas: 15, faturamento: 12500.00 },
    { mes: 'Fevereiro/2025', totalVendas: 22, faturamento: 18750.00 },
    { mes: 'Março/2025', totalVendas: 18, faturamento: 15200.00 },
  ];

  const relatorioProdutividade = [
    { vendedor: 'Maria Santos', totalVendas: 35, faturamento: 28450.00 },
    { vendedor: 'Pedro Costa', totalVendas: 20, faturamento: 16000.00 },
  ];

  const relatorioEstoqueBaixo = [
    { produto: 'Mouse Logitech MX Master', estoque: 3, estoqueMinimo: 5 },
    { produto: 'Webcam Logitech C920', estoque: 2, estoqueMinimo: 5 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Relatórios</h1>
        <p className="text-gray-600 mt-2">Visualize relatórios e análises do sistema</p>
      </div>

      <Tabs defaultValue="vendas" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="vendas" className="flex items-center space-x-2">
            <BarChart3 size={16} />
            <span>Vendas Mensais</span>
          </TabsTrigger>
          <TabsTrigger value="produtividade" className="flex items-center space-x-2">
            <TrendingUp size={16} />
            <span>Produtividade</span>
          </TabsTrigger>
          <TabsTrigger value="estoque" className="flex items-center space-x-2">
            <Package size={16} />
            <span>Estoque Baixo</span>
          </TabsTrigger>
        </TabsList>

        {/* Relatório de Vendas Mensais */}
        <TabsContent value="vendas" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Relatório de Vendas Mensais</CardTitle>
              <CardDescription>Análise de vendas por mês</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="mesAno">Filtrar por Mês/Ano</Label>
                    <Input
                      id="mesAno"
                      type="month"
                      value={mesAno}
                      onChange={(e) => setMesAno(e.target.value)}
                    />
                  </div>
                  <div className="flex items-end">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                      <FileText className="mr-2 h-4 w-4" />
                      Gerar Relatório
                    </Button>
                  </div>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Mês/Ano</TableHead>
                      <TableHead className="text-center">Total de Vendas</TableHead>
                      <TableHead className="text-right">Faturamento</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {relatorioVendasMensais.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{item.mes}</TableCell>
                        <TableCell className="text-center">{item.totalVendas}</TableCell>
                        <TableCell className="text-right font-bold text-green-600">
                          R$ {item.faturamento.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-gray-50">
                      <TableCell className="font-bold">TOTAL</TableCell>
                      <TableCell className="text-center font-bold">
                        {relatorioVendasMensais.reduce((sum, item) => sum + item.totalVendas, 0)}
                      </TableCell>
                      <TableCell className="text-right font-bold text-green-600 text-lg">
                        R$ {relatorioVendasMensais.reduce((sum, item) => sum + item.faturamento, 0).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Cards de Resumo */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Melhor Mês</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold">Fevereiro/2025</p>
                <p className="text-sm text-gray-500">22 vendas</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Média Mensal</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-blue-600">18.3 vendas</p>
                <p className="text-sm text-gray-500">Por mês</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Crescimento</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-green-600">+46.7%</p>
                <p className="text-sm text-gray-500">Jan para Fev</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Relatório de Produtividade */}
        <TabsContent value="produtividade" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Relatório de Produtividade por Vendedor</CardTitle>
              <CardDescription>Performance individual dos vendedores</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vendedor">Filtrar por Vendedor</Label>
                    <Select value={vendedor} onValueChange={setVendedor}>
                      <SelectTrigger>
                        <SelectValue placeholder="Todos os vendedores" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todos">Todos os vendedores</SelectItem>
                        <SelectItem value="maria">Maria Santos</SelectItem>
                        <SelectItem value="pedro">Pedro Costa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                      <FileText className="mr-2 h-4 w-4" />
                      Gerar Relatório
                    </Button>
                  </div>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vendedor</TableHead>
                      <TableHead className="text-center">Total de Vendas</TableHead>
                      <TableHead className="text-right">Faturamento</TableHead>
                      <TableHead className="text-right">Ticket Médio</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {relatorioProdutividade.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{item.vendedor}</TableCell>
                        <TableCell className="text-center">{item.totalVendas}</TableCell>
                        <TableCell className="text-right font-bold text-green-600">
                          R$ {item.faturamento.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right text-blue-600">
                          R$ {(item.faturamento / item.totalVendas).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Cards de Destaque */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">🏆 Melhor Vendedor</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">Maria Santos</p>
                <p className="text-gray-600 mt-2">35 vendas realizadas</p>
                <p className="text-green-600 font-bold text-xl mt-1">R$ 28,450.00</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">📊 Ticket Médio Geral</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-blue-600">R$ 808.18</p>
                <p className="text-gray-600 mt-2">Média por venda</p>
                <p className="text-sm text-gray-500 mt-1">Baseado em 55 vendas</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Relatório de Estoque Baixo */}
        <TabsContent value="estoque" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Relatório de Estoque Baixo</CardTitle>
              <CardDescription>Produtos que precisam de reabastecimento</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-end">
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <FileText className="mr-2 h-4 w-4" />
                    Gerar Relatório
                  </Button>
                </div>

                {relatorioEstoqueBaixo.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="mx-auto h-12 w-12 text-green-500 mb-4" />
                    <p className="text-lg font-medium text-gray-800">Estoque em Dia!</p>
                    <p className="text-gray-600 mt-2">Nenhum produto com estoque baixo no momento.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produto</TableHead>
                        <TableHead className="text-center">Estoque Atual</TableHead>
                        <TableHead className="text-center">Estoque Mínimo</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {relatorioEstoqueBaixo.map((item, index) => (
                        <TableRow key={index} className="bg-yellow-50">
                          <TableCell className="font-medium">{item.produto}</TableCell>
                          <TableCell className="text-center font-bold text-red-600">
                            {item.estoque}
                          </TableCell>
                          <TableCell className="text-center">{item.estoqueMinimo}</TableCell>
                          <TableCell className="text-center">
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-200 text-yellow-800">
                              Reabastecer
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Alerta */}
          {relatorioEstoqueBaixo.length > 0 && (
            <Card className="border-yellow-300 bg-yellow-50">
              <CardHeader>
                <CardTitle className="text-yellow-800 flex items-center space-x-2">
                  <Package size={20} />
                  <span>Atenção: Produtos com Estoque Baixo</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-yellow-700">
                  Existem {relatorioEstoqueBaixo.length} produto(s) com estoque abaixo do mínimo recomendado. 
                  Entre em contato com os fornecedores para reabastecer.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Relatorios;
