import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Mail, ArrowLeft } from 'lucide-react';
import logo from '../assets/logo.jpeg';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setEmailSent(true);
      } else {
        alert(data.message || 'Erro ao enviar e-mail de recuperação');
      }
    } catch (error) {
      alert('Erro ao conectar com o servidor');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <img src={logo} alt="SISVEN Logo" className="h-20 w-20 rounded-full object-cover shadow-lg" />
          </div>
          <CardTitle className="text-3xl font-bold text-gray-800">Recuperar Senha</CardTitle>
          <CardDescription className="text-gray-600">
            {emailSent 
              ? 'Instruções enviadas para seu e-mail' 
              : 'Digite seu e-mail para receber instruções de recuperação'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!emailSent ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700">E-mail</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
                {isLoading ? 'Enviando...' : 'Enviar Instruções'}
              </Button>
            </form>
          ) : (
            <div className="text-center space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800">
                  Um e-mail foi enviado para <strong>{email}</strong> com instruções para redefinir sua senha.
                </p>
              </div>
              <p className="text-sm text-gray-600">
                Verifique sua caixa de entrada e siga as instruções para criar uma nova senha.
              </p>
            </div>
          )}

          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center text-blue-600 hover:text-blue-700 hover:underline text-sm"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Voltar para o login
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

