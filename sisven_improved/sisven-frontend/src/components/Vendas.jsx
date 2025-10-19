import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx';
import { ShoppingCart, Plus, Trash2, Search, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';

const Vendas = () => {
  const { user } = useAuth();
  const [carrinho, setCarrinho] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [clienteData, setClienteData] = useState({
    cliente: '',
    cpfcliente: '',
    contato: ''
  });

  useEffect(() => {
    carregarProdutos();
  }, []);

  const carregarProdutos = () => {
    // Dados mockados - substituir por chamada à API
    const dadosMock = [
      { idpro: 1, despro: 'Notebook Dell Inspiron', valpro: 3500.00, estoque: 15 },
      { idpro: 2, despro: 'Mouse Logitech MX Master', valpro: 450.00, estoque: 3 },
      { idpro: 3, despro: 'Teclado Mecânico RGB', valpro: 350.00, estoque: 25 },
      { idpro: 4, despro: 'Monitor LG 27"', valpro: 1200.00, estoque: 8 },
      { idpro: 5, despro: 'Webcam Logitech C920', valpro: 550.00, estoque: 2 },
    ];
    setProdutos(dadosMock);
  };

  const adicionarAoCarrinho = (produto) => {
    const itemExistente = carrinho.find(item => item.idpro === produto.idpro);
    
    if (itemExistente) {
      if (itemExistente.quantidade >= produto.estoque) {
        toast.error('Quantidade em estoque insuficiente!');
        return;
      }
      setCarrinho(carrinho.map(item =>
        item.idpro === produto.idpro
          ? { ...item, quantidade: item.quantidade + 1 }
          : item
      ));
    } else {
      setCarrinho([...carrinho, { ...produto, quantidade: 1 }]);
    }
    toast.success('Produto adicionado ao carrinho!');
  };

  const removerDoCarrinho = (idpro) => {
    setCarrinho(carrinho.filter(item => item.idpro !== idpro));
    toast.success('Produto removido do carrinho!');
  };

  const atualizarQuantidade = (idpro, novaQuantidade) => {
    const produto = produtos.find(p => p.idpro === idpro);
    
    if (novaQuantidade <= 0) {
      removerDoCarrinho(idpro);
      return;
    }
    
    if (novaQuantidade > produto.estoque) {
      toast.error('Quantidade maior que o estoque disponível!');
      return;
    }

    setCarrinho(carrinho.map(item =>
      item.idpro === idpro ? { ...item, quantidade: novaQuantidade } : item
    ));
  };

  const calcularTotal = () => {
    return carrinho.reduce((total, item) => total + (item.valpro * item.quantidade), 0);
  };

  const formatCPF = (value) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,3})(\d{0,2})$/);
    if (match) {
      return [match[1], match[2], match[3], match[4]].filter(Boolean).join('.').replace(/\.(\d{2})$/, '-$1');
    }
    return value;
  };

  const handleClienteChange = (e) => {
    const { name, value } = e.target;
    if (name === 'cpfcliente') {
      setClienteData(prev => ({ ...prev, [name]: formatCPF(value) }));
    } else {
      setClienteData(prev => ({ ...prev, [name]: value }));
    }
  };

  const finalizarVenda = () => {
    if (!clienteData.cliente || !clienteData.cpfcliente) {
      toast.error('Nome e CPF do cliente são obrigatórios!');
      return;
    }

    if (carrinho.length === 0) {
      toast.error('Adicione pelo menos um produto ao carrinho!');
      return;
    }

    // Aqui você faria a chamada à API para salvar a venda
    const venda = {
      cliente: clienteData.cliente,
      cpfcliente: clienteData.cpfcliente,
      contato: clienteData.contato,
      idusuario: user?.iduser || 1,
      totalvenda: calcularTotal(),
      itens: carrinho.map(item => ({
        idproduto: item.idpro,
        quantidade: item.quantidade,
        valorunitario: item.valpro
      })),
      datavenda: new Date().toISOString()
    };

    console.log('Venda finalizada:', venda);
    
    toast.success('Venda realizada com sucesso!');
    setCarrinho([]);
    setClienteData({ cliente: '', cpfcliente: '', contato: '' });
    setIsDialogOpen(false);
  };

  const limparCarrinho = () => {
    setCarrinho([]);
    toast.success('Carrinho limpo!');
  };

  const produtosFiltrados = produtos.filter(p =>
    p.despro.toLowerCase().includes(searchTerm.toLowerCase()) && p.estoque > 0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Realizar Venda</h1>
        <p className="text-gray-600 mt-2">Adicione produtos ao carrinho e finalize a venda</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista de Produtos */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Produtos Disponíveis</CardTitle>
            <CardDescription>Selecione os produtos para adicionar ao carrinho</CardDescription>
            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <Input
                placeholder="Buscar produto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {produtosFiltrados.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Nenhum produto disponível</p>
              ) : (
                produtosFiltrados.map((produto) => (
                  <div
                    key={produto.idpro}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{produto.despro}</p>
                      <p className="text-sm text-gray-500">
                        Estoque: {produto.estoque} | R$ {produto.valpro.toFixed(2)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => adicionarAoCarrinho(produto)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Adicionar
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Carrinho */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ShoppingCart size={20} />
              <span>Carrinho</span>
            </CardTitle>
            <CardDescription>{carrinho.length} item(ns)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {carrinho.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Carrinho vazio</p>
              ) : (
                <>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {carrinho.map((item) => (
                      <div key={item.idpro} className="border-b pb-3">
                        <div className="flex items-start justify-between mb-2">
                          <p className="font-medium text-sm">{item.despro}</p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removerDoCarrinho(item.idpro)}
                            className="text-red-600 hover:text-red-700 h-6 w-6 p-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => atualizarQuantidade(item.idpro, item.quantidade - 1)}
                              className="h-6 w-6 p-0"
                            >
                              -
                            </Button>
                            <span className="text-sm w-8 text-center">{item.quantidade}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => atualizarQuantidade(item.idpro, item.quantidade + 1)}
                              className="h-6 w-6 p-0"
                            >
                              +
                            </Button>
                          </div>
                          <p className="text-sm font-bold">
                            R$ {(item.valpro * item.quantidade).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="border-t pt-4 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold">Total:</span>
                      <span className="text-2xl font-bold text-green-600">
                        R$ {calcularTotal().toFixed(2)}
                      </span>
                    </div>
                    
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="w-full bg-green-600 hover:bg-green-700">
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Finalizar Venda
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Dados do Cliente</DialogTitle>
                          <DialogDescription>
                            Preencha os dados do cliente para finalizar a venda
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="cliente">Nome do Cliente *</Label>
                            <Input
                              id="cliente"
                              name="cliente"
                              value={clienteData.cliente}
                              onChange={handleClienteChange}
                              placeholder="Nome completo"
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="cpfcliente">CPF do Cliente *</Label>
                            <Input
                              id="cpfcliente"
                              name="cpfcliente"
                              value={clienteData.cpfcliente}
                              onChange={handleClienteChange}
                              placeholder="000.000.000-00"
                              maxLength={14}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="contato">Contato (opcional)</Label>
                            <Input
                              id="contato"
                              name="contato"
                              value={clienteData.contato}
                              onChange={handleClienteChange}
                              placeholder="(00) 00000-0000"
                            />
                          </div>
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-sm text-gray-600 mb-2">Resumo da Venda:</p>
                            <p className="text-sm"><strong>Itens:</strong> {carrinho.length}</p>
                            <p className="text-lg font-bold text-green-600 mt-2">
                              Total: R$ {calcularTotal().toFixed(2)}
                            </p>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              onClick={finalizarVenda}
                              className="flex-1 bg-green-600 hover:bg-green-700"
                            >
                              Confirmar Venda
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => setIsDialogOpen(false)}
                              className="flex-1"
                            >
                              Cancelar
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                    
                    <Button
                      variant="outline"
                      className="w-full text-red-600 hover:text-red-700"
                      onClick={limparCarrinho}
                    >
                      Limpar Carrinho
                    </Button>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Vendas;
