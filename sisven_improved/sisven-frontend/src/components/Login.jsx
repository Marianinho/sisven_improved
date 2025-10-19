import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Mail, Lock } from 'lucide-react';
import logo from '../assets/logo.jpeg';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';

export default function Login() {
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ cpf: cpf.replace(/\D/g, ''), password }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Login realizado com sucesso!');
        localStorage.setItem('token', data.token);
        login({ email: cpf }); // Supondo que o CPF é usado como identificador de usuário
        navigate('/dashboard');
      } else {
        // Tratamento de erros mais granular
        if (response.status === 400) {
          toast.error(data.message || 'Dados inválidos. Verifique o CPF e a senha.');
        } else if (response.status === 401) {
          toast.error(data.message || 'CPF ou senha incorretos.');
        } else if (response.status === 403) {
          toast.error(data.message || 'Usuário inativo ou sem permissão.');
        } else if (response.status === 500) {
          toast.error(data.message || 'Erro interno do servidor. Tente novamente mais tarde.');
        } else {
          toast.error(data.message || 'Erro desconhecido ao realizar login.');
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

  const formatCPF = (value) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,3})(\d{0,2})$/);
    if (match) {
      return [match[1], match[2], match[3], match[4]].filter(Boolean).join('.').substring(0, 14);
    }
    return value;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <img src={logo} alt="SISVEN Logo" className="h-20 w-20 rounded-full object-cover shadow-lg" />
          </div>
          <CardTitle className="text-3xl font-bold text-gray-800">Bem-vindo ao SISVEN</CardTitle>
          <CardDescription className="text-gray-600">
            Faça login para acessar o sistema de vendas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cpf" className="text-gray-700">CPF</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  id="cpf"
                  type="text"
                  placeholder="000.000.000-00"
                  value={cpf}
                  onChange={(e) => setCpf(formatCPF(e.target.value))}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-700">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  minLength={6}
                />
              </div>
            </div>
            {errors.form && <p className="text-red-500 text-sm text-center">{errors.form}</p>}
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
              {isLoading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>

          <div className="space-y-2 text-center text-sm">
            <button
              type="button"
              onClick={() => navigate('/forgot-password')}
              className="text-blue-600 hover:text-blue-700 hover:underline"
            >
              Esqueceu sua senha?
            </button>
            <div className="text-gray-600">
              Não tem uma conta?{' '}
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="text-blue-600 hover:text-blue-700 font-semibold hover:underline"
              >
                Cadastre-se
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

