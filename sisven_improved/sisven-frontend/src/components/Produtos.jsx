import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Plus, Pencil, Trash2, Search, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

const Produtos = () => {
  const [produtos, setProdutos] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    despro: '',
    valpro: '',
    estoque: ''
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.despro || !formData.valpro || !formData.estoque) {
      toast.error('Todos os campos são obrigatórios!');
      return;
    }

    const valor = parseFloat(formData.valpro);
    const estoque = parseInt(formData.estoque);

    if (isNaN(valor) || valor <= 0) {
      toast.error('Valor deve ser um número positivo!');
      return;
    }

    if (isNaN(estoque) || estoque < 0) {
      toast.error('Estoque deve ser um número não negativo!');
      return;
    }

    if (editingId) {
      // Atualizar produto
      setProdutos(prev => prev.map(p => 
        p.idpro === editingId ? { ...formData, idpro: editingId, valpro: valor, estoque } : p
      ));
      toast.success('Produto atualizado com sucesso!');
    } else {
      // Adicionar novo produto
      const novoProduto = {
        ...formData,
        idpro: Date.now(),
        valpro: valor,
        estoque
      };
      setProdutos(prev => [...prev, novoProduto]);
      toast.success('Produto cadastrado com sucesso!');
    }

    resetForm();
    setIsDialogOpen(false);
  };

  const handleEdit = (produto) => {
    setFormData({
      despro: produto.despro,
      valpro: produto.valpro.toString(),
      estoque: produto.estoque.toString()
    });
    setEditingId(produto.idpro);
    setIsDialogOpen(true);
  };

  const handleDelete = (id) => {
    setProdutos(prev => prev.filter(p => p.idpro !== id));
    toast.success('Produto excluído com sucesso!');
  };

  const resetForm = () => {
    setFormData({
      despro: '',
      valpro: '',
      estoque: ''
    });
    setEditingId(null);
  };

  const filteredProdutos = produtos.filter(p =>
    p.despro.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getEstoqueStatus = (estoque) => {
    if (estoque === 0) return { label: 'Esgotado', color: 'bg-red-100 text-red-800' };
    if (estoque <= 5) return { label: 'Baixo', color: 'bg-yellow-100 text-yellow-800' };
    return { label: 'Normal', color: 'bg-green-100 text-green-800' };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Gestão de Produtos</h1>
          <p className="text-gray-600 mt-2">Cadastre e gerencie os produtos do estoque</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              Novo Produto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Editar Produto' : 'Cadastrar Produto'}</DialogTitle>
              <DialogDescription>
                Preencha os dados do produto abaixo
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="despro">Descrição do Produto</Label>
                <Input
                  id="despro"
                  name="despro"
                  value={formData.despro}
                  onChange={handleInputChange}
                  placeholder="Digite a descrição do produto"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="valpro">Valor (R$)</Label>
                <Input
                  id="valpro"
                  name="valpro"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.valpro}
                  onChange={handleInputChange}
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="estoque">Quantidade em Estoque</Label>
                <Input
                  id="estoque"
                  name="estoque"
                  type="number"
                  min="0"
                  value={formData.estoque}
                  onChange={handleInputChange}
                  placeholder="0"
                  required
                />
              </div>
              <div className="flex space-x-2 pt-4">
                <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
                  {editingId ? 'Atualizar' : 'Cadastrar'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetForm();
                    setIsDialogOpen(false);
                  }}
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Lista de Produtos</CardTitle>
              <CardDescription>Total: {produtos.length} produto(s) cadastrado(s)</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <Input
                placeholder="Buscar produto..."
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
                <TableHead>Descrição</TableHead>
                <TableHead>Valor Unitário</TableHead>
                <TableHead>Estoque</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProdutos.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                    Nenhum produto encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filteredProdutos.map((produto) => {
                  const status = getEstoqueStatus(produto.estoque);
                  return (
                    <TableRow key={produto.idpro}>
                      <TableCell className="font-medium">{produto.despro}</TableCell>
                      <TableCell>R$ {produto.valpro.toFixed(2)}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span>{produto.estoque}</span>
                          {produto.estoque <= 5 && (
                            <AlertTriangle className="h-4 w-4 text-yellow-600" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={status.color}>{status.label}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(produto)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja excluir o produto <strong>{produto.despro}</strong>? 
                                  Esta ação não pode ser desfeita.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(produto.idpro)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {produtos.some(p => p.estoque <= 5) && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-800 flex items-center space-x-2">
              <AlertTriangle size={20} />
              <span>Alerta de Estoque Baixo</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-yellow-700">
              {produtos.filter(p => p.estoque <= 5).length} produto(s) com estoque baixo ou esgotado. 
              Considere reabastecer.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Produtos;
