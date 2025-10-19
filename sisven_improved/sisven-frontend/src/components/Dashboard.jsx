import React from 'react';
import { useAuth } from '../AuthContext';

const Dashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div>
      <h1>Bem-vindo ao Dashboard!</h1>
      {user && <p>Usuário logado: {user.email}</p>}
      <button onClick={logout}>Sair</button>
    </div>
  );
};

export default Dashboard;

