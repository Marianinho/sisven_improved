import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog.jsx';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';

const Funcionarios = () => {
  const [funcionarios, setFuncionarios] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nomeuser: '',
    cpfuser: '',
    emailuser: '',
    tipouser: 'Vendedor',
    senha: ''
  });

  useEffect(() => {
    carregarFuncionarios();
  }, []);

  const carregarFuncionarios = () => {
    // Dados mockados - substituir por chamada à API
    const dadosMock = [
      { iduser: 1, nomeuser: 'João Silva', cpfuser: '12345678901', emailuser: 'joao@email.com', tipouser: 'Administrador' },
      { iduser: 2, nomeuser: 'Maria Santos', cpfuser: '98765432100', emailuser: 'maria@email.com', tipouser: 'Vendedor' },
      { iduser: 3, nomeuser: 'Pedro Oliveira', cpfuser: '45678912300', emailuser: 'pedro@email.com', tipouser: 'Vendedor' },
    ];
    setFuncionarios(dadosMock);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value) => {
    setFormData(prev => ({ ...prev, tipouser: value }));
  };

  const formatCPF = (value) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,3})(\d{0,2})$/);
    if (match) {
      return [match[1], match[2], match[3], match[4]].filter(Boolean).join('.').replace(/\.(\d{2})$/, '-$1');
    }
    return value;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.nomeuser || !formData.cpfuser || !formData.emailuser || !formData.senha) {
      toast.error('Todos os campos são obrigatórios!');
      return;
    }

    if (editingId) {
      // Atualizar funcionário
      setFuncionarios(prev => prev.map(f => 
        f.iduser === editingId ? { ...formData, iduser: editingId } : f
      ));
      toast.success('Funcionário atualizado com sucesso!');
    } else {
      // Adicionar novo funcionário
      const novoFuncionario = {
        ...formData,
        iduser: Date.now()
      };
      setFuncionarios(prev => [...prev, novoFuncionario]);
      toast.success('Funcionário cadastrado com sucesso!');
    }

    resetForm();
    setIsDialogOpen(false);
  };

  const handleEdit = (funcionario) => {
    setFormData({
      nomeuser: funcionario.nomeuser,
      cpfuser: funcionario.cpfuser,
      emailuser: funcionario.emailuser,
      tipouser: funcionario.tipouser,
      senha: ''
    });
    setEditingId(funcionario.iduser);
    setIsDialogOpen(true);
  };

  const handleDelete = (id) => {
    setFuncionarios(prev => prev.filter(f => f.iduser !== id));
    toast.success('Funcionário excluído com sucesso!');
  };

  const resetForm = () => {
    setFormData({
      nomeuser: '',
      cpfuser: '',
      emailuser: '',
      tipouser: 'Vendedor',
      senha: ''
    });
    setEditingId(null);
  };

  const filteredFuncionarios = funcionarios.filter(f =>
    f.nomeuser.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.cpfuser.includes(searchTerm) ||
    f.emailuser.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Gestão de Funcionários</h1>
          <p className="text-gray-600 mt-2">Cadastre e gerencie os funcionários do sistema</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              Novo Funcionário
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Editar Funcionário' : 'Cadastrar Funcionário'}</DialogTitle>
              <DialogDescription>
                Preencha os dados do funcionário abaixo
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nomeuser">Nome Completo</Label>
                <Input
                  id="nomeuser"
                  name="nomeuser"
                  value={formData.nomeuser}
                  onChange={handleInputChange}
                  placeholder="Digite o nome completo"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cpfuser">CPF</Label>
                <Input
                  id="cpfuser"
                  name="cpfuser"
                  value={formData.cpfuser}
                  onChange={(e) => {
                    const formatted = formatCPF(e.target.value);
                    setFormData(prev => ({ ...prev, cpfuser: formatted }));
                  }}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emailuser">E-mail</Label>
                <Input
                  id="emailuser"
                  name="emailuser"
                  type="email"
                  value={formData.emailuser}
                  onChange={handleInputChange}
                  placeholder="email@exemplo.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tipouser">Tipo de Usuário</Label>
                <Select value={formData.tipouser} onValueChange={handleSelectChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Vendedor">Vendedor</SelectItem>
                    <SelectItem value="Administrador">Administrador</SelectItem>
                    <SelectItem value="Treinamento">Treinamento</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="senha">Senha</Label>
                <Input
                  id="senha"
                  name="senha"
                  type="password"
                  value={formData.senha}
                  onChange={handleInputChange}
                  placeholder="Digite a senha"
                  minLength={6}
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
              <CardTitle>Lista de Funcionários</CardTitle>
              <CardDescription>Total: {funcionarios.length} funcionário(s)</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <Input
                placeholder="Buscar por nome, CPF ou email..."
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
                <TableHead>Nome</TableHead>
                <TableHead>CPF</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFuncionarios.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                    Nenhum funcionário encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filteredFuncionarios.map((funcionario) => (
                  <TableRow key={funcionario.iduser}>
                    <TableCell className="font-medium">{funcionario.nomeuser}</TableCell>
                    <TableCell>{funcionario.cpfuser}</TableCell>
                    <TableCell>{funcionario.emailuser}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        funcionario.tipouser === 'Administrador' ? 'bg-purple-100 text-purple-800' :
                        funcionario.tipouser === 'Vendedor' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {funcionario.tipouser}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(funcionario)}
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
                                Tem certeza que deseja excluir o funcionário <strong>{funcionario.nomeuser}</strong>? 
                                Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(funcionario.iduser)}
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
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Funcionarios;
