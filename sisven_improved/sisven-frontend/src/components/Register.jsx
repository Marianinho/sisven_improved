import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx';
import { Checkbox } from '@/components/ui/checkbox.jsx';
import { User, Mail, Lock, Phone, MapPin, FileText, CreditCard } from 'lucide-react';
import logo from '../assets/logo.jpeg';
import { toast } from 'sonner';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    cpf: '',
    email: '',
    password: '',
    confirmPassword: '',
    isSeller: false,
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    documentId: '',
    businessName: '',
    businessDocument: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const formatCPF = (value) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,3})(\d{0,2})$/);
    if (match) {
      return [match[1], match[2], match[3], match[4]].filter(Boolean).join('.').substring(0, 14);
    }
    return value;
  };

  const formatPhone = (value) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{0,2})(\d{0,5})(\d{0,4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`.replace(/[()-\s]+$/, '');
    }
    return value;
  };

  const formatZipCode = (value) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{0,5})(\d{0,3})$/);
    if (match) {
      return [match[1], match[2]].filter(Boolean).join('-');
    }
    return value;
  };

  const validateForm = () => {
    let newErrors = {};
    if (!formData.name) newErrors.name = 'Nome é obrigatório.';
    if (!formData.email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(formData.email)) newErrors.email = 'E-mail inválido.';
    
    const cleanedCpf = formData.cpf.replace(/\D/g, '');
    if (!formData.cpf || !/^\d{11}$/.test(cleanedCpf)) newErrors.cpf = 'CPF inválido. Deve conter 11 dígitos.';

    if (!formData.password || formData.password.length < 6) newErrors.password = 'A senha deve ter no mínimo 6 caracteres.';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'As senhas não coincidem.';

    if (formData.isSeller) {
      if (!formData.phone) newErrors.phone = 'Telefone é obrigatório para vendedor.';
      if (!formData.address) newErrors.address = 'Endereço é obrigatório para vendedor.';
      if (!formData.city) newErrors.city = 'Cidade é obrigatória para vendedor.';
      if (!formData.state) newErrors.state = 'Estado é obrigatório para vendedor.';
      if (!formData.zipCode) newErrors.zipCode = 'CEP é obrigatório para vendedor.';
      if (!formData.documentId) newErrors.documentId = 'RG é obrigatório para vendedor.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Por favor, corrija os erros no formulário.');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        toast.success('Cadastro realizado com sucesso! Faça login para continuar.');
        navigate('/'); // Redireciona para a página de login
      } else {
        // Tratamento de erros mais granular
        if (response.status === 400) {
          toast.error(data.message || 'Dados inválidos. Verifique as informações fornecidas.');
        } else if (response.status === 400 && data.message && (data.message.includes("CPF") || data.message.includes("e-mail"))) { // CPF/Email já cadastrado
          toast.error(data.message || 'Já existe uma conta com este CPF ou e-mail.');
        } else if (response.status === 500) {
          toast.error(data.message || 'Erro interno do servidor. Tente novamente mais tarde.');
        } else {
          toast.error(data.message || 'Erro desconhecido ao realizar cadastro.');
        }
      }
    } catch (error) {
      // Erros de rede ou problemas na requisição
      console.error('Erro de conexão:', error);
      toast.error('Não foi possível conectar ao servidor. Verifique sua conexão ou tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4 py-8">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <img src={logo} alt="SISVEN Logo" className="h-20 w-20 rounded-full object-cover shadow-lg" />
          </div>
          <CardTitle className="text-3xl font-bold text-gray-800">Criar Conta</CardTitle>
          <CardDescription className="text-gray-600">
            Preencha os dados abaixo para se cadastrar no SISVEN
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Dados Básicos */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Dados Básicos</h3>
              
              <div className="space-y-2">
                <Label htmlFor="name" className="text-gray-700">Nome Completo</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="Digite seu nome completo"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    className="pl-10"
                    required
                  />
                  {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cpf" className="text-gray-700">CPF</Label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      id="cpf"
                      type="text"
                      placeholder="000.000.000-00"
                      value={formData.cpf}
                      onChange={(e) => handleChange('cpf', formatCPF(e.target.value))}
                      className="pl-10"
                      required
                      maxLength={14}
                    />
                    {errors.cpf && <p className="text-red-500 text-sm mt-1">{errors.cpf}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-gray-700">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      className="pl-10"
                      required
                    />
                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-gray-700">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Mínimo 6 caracteres"
                      value={formData.password}
                      onChange={(e) => handleChange('password', e.target.value)}
                      className="pl-10"
                      required
                      minLength={6}
                    />
                    {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-gray-700">Confirmar Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Digite a senha novamente"
                      value={formData.confirmPassword}
                      onChange={(e) => handleChange('confirmPassword', e.target.value)}
                      className="pl-10"
                      required
                      minLength={6}
                    />
                    {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
                  </div>
                </div>
              </div>
            </div>

            {/* Opção de Vendedor */}
            <div className="flex items-center space-x-2 p-4 bg-blue-50 rounded-lg">
              <Checkbox
                id="isSeller"
                checked={formData.isSeller}
                onCheckedChange={(checked) => handleChange('isSeller', checked)}
              />
              <Label htmlFor="isSeller" className="text-gray-700 cursor-pointer">
                Desejo me cadastrar como vendedor
              </Label>
            </div>

            {/* Campos Adicionais para Vendedor */}
            {formData.isSeller && (
              <div className="space-y-4 border-t pt-4">
                <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Informações do Vendedor</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-gray-700">Telefone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <Input
                        id="phone"
                        type="text"
                        placeholder="(00) 00000-0000"
                        value={formData.phone}
                        onChange={(e) => handleChange('phone', formatPhone(e.target.value))}
                        className="pl-10"
                        required={formData.isSeller}
                        maxLength={15}
                      />
                      {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="documentId" className="text-gray-700">RG</Label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <Input
                        id="documentId"
                        type="text"
                        placeholder="Digite seu RG"
                        value={formData.documentId}
                        onChange={(e) => handleChange('documentId', e.target.value)}
                        className="pl-10"
                        required={formData.isSeller}
                      />
                      {errors.documentId && <p className="text-red-500 text-sm mt-1">{errors.documentId}</p>}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-gray-700">Endereço Completo</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      id="address"
                      type="text"
                      placeholder="Rua, número, complemento"
                      value={formData.address}
                      onChange={(e) => handleChange('address', e.target.value)}
                      className="pl-10"
                      required={formData.isSeller}
                    />
                    {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-gray-700">Cidade</Label>
                    <Input
                      id="city"
                      type="text"
                      placeholder="Cidade"
                      value={formData.city}
                      onChange={(e) => handleChange('city', e.target.value)}
                      required={formData.isSeller}
                    />
                    {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="state" className="text-gray-700">Estado</Label>
                    <Input
                      id="state"
                      type="text"
                      placeholder="UF"
                      value={formData.state}
                      onChange={(e) => handleChange('state', e.target.value.toUpperCase())}
                      required={formData.isSeller}
                      maxLength={2}
                    />
                    {errors.state && <p className="text-red-500 text-sm mt-1">{errors.state}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="zipCode" className="text-gray-700">CEP</Label>
                    <Input
                      id="zipCode"
                      type="text"
                      placeholder="00000-000"
                      value={formData.zipCode}
                      onChange={(e) => handleChange('zipCode', formatZipCode(e.target.value))}
                      required={formData.isSeller}
                      maxLength={9}
                    />
                    {errors.zipCode && <p className="text-red-500 text-sm mt-1">{errors.zipCode}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="businessName" className="text-gray-700">Nome da Empresa (Opcional)</Label>
                    <Input
                      id="businessName"
                      type="text"
                      placeholder="Nome da empresa"
                      value={formData.businessName}
                      onChange={(e) => handleChange('businessName', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="businessDocument" className="text-gray-700">CNPJ (Opcional)</Label>
                    <Input
                      id="businessDocument"
                      type="text"
                      placeholder="00.000.000/0000-00"
                      value={formData.businessDocument}
                      onChange={(e) => handleChange('businessDocument', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
              {isLoading ? 'Cadastrando...' : 'Criar Conta'}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-600">
            Já tem uma conta?{' '}
            <a href="/" className="font-medium text-blue-600 hover:underline">Faça login</a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

