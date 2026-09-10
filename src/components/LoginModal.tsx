import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { fetchApi } from '../services/api';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const res = await fetchApi('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (res.ok) {
      // login(data.token);
      login(email, password);
      onClose();
    } else {
      setError(data.error || 'Credenciais inválidas.');
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: '#2b2d31', padding: '2rem', borderRadius: '8px', width: '320px', color: '#fff' }}>
        <h3>Login Administrador</h3>
        {error && <p style={{ color: '#f23f43', fontSize: '0.85rem' }}>{error}</p>}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <input 
            type="email" 
            placeholder="E-mail" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            required 
            style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #4e5058', background: '#1e1f22', color: '#fff' }}
          />
          <input 
            type="password" 
            placeholder="Senha" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            required 
            style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #4e5058', background: '#1e1f22', color: '#fff' }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={onClose} style={{ background: 'transparent', color: '#b5bac1', border: 'none', cursor: 'pointer' }}>Cancelar</button>
            <button type="submit" style={{ background: '#5865f2', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}>Entrar</button>
          </div>
        </form>
      </div>
    </div>
  );
}


// import { useState } from 'react';
// import { fetchApi } from '../services/api';

// interface LoginModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onLoginSuccess: () => void;
// }

// export function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps) {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');

//   if (!isOpen) return null;

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError('');

//     try {
//       const response = await fetchApi('/login', {
//         method: 'POST',
//         body: JSON.stringify({ email, password }),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.error || 'Falha ao autenticar.');
//       }

//       // Salva o token no localStorage
//       localStorage.setItem('admin_token', data.token);
//       onLoginSuccess();
//       onClose();
//     } catch (err: any) {
//       setError(err.message);
//     }
//   };

//   return (
//     <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
//       <div style={{ background: '#2b2d31', padding: '2rem', borderRadius: '8px', width: '320px', color: '#fff' }}>
//         <h3>Login do Administrador</h3>
//         {error && <p style={{ color: '#f23f43', fontSize: '0.85rem' }}>{error}</p>}
        
//         <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
//           <input 
//             type="email" 
//             placeholder="E-mail admin" 
//             value={email} 
//             onChange={(e) => setEmail(e.target.value)}
//             required 
//             style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #4e5058', background: '#1e1f22', color: '#fff' }}
//           />
//           <input 
//             type="password" 
//             placeholder="Senha" 
//             value={password} 
//             onChange={(e) => setPassword(e.target.value)}
//             required 
//             style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #4e5058', background: '#1e1f22', color: '#fff' }}
//           />
//           <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
//             <button type="button" onClick={onClose} style={{ background: 'transparent', color: '#b5bac1', border: 'none', cursor: 'pointer' }}>Cancelar</button>
//             <button type="submit" style={{ background: '#5865f2', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}>Entrar</button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }