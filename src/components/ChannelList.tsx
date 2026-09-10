import { useState } from 'react';
import { useApp, CHANNELS } from '../context/AppContext';
import { LoginModal } from './LoginModal';

export function ChannelList() {
  const { selectedChannel, setSelectedChannel } = useApp();

  const { isAdmin, logout } = useApp();
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  // Função centralizada para fazer o scroll até a tela do meio
  const scrollToChannelPosts = () => {
    const channelPosts = document.querySelector('.channel_posts');
    if (channelPosts) {
      channelPosts.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'nearest', 
        inline: 'start' 
      });
    }
  };

  // Handler para gerenciar a seleção e a animação de scroll
  const handleSelectChannel = (channelId: string) => {
    setSelectedChannel(channelId);
    scrollToChannelPosts(); // Dispara o scroll automático para o meio
  };

  return (
    
    <div className='channels'>
      {/* login.............................................. */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>ProtoGuild</h2>

            {isAdmin ? (
              <button onClick={logout}>Sair (Modo Admin)</button>
            ) : (
              <button onClick={() => setIsLoginOpen(true)}>Login Admin</button>
            )}

            <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
          </header>

      {/* ...................................................  */}
      <h3>Canais</h3>
      {CHANNELS.map((channel) => (
        <div
          key={channel.id}
          /* Atribui a nova função passando o ID do canal clicado */
          onClick={() => handleSelectChannel(channel.id)}
          className={`channel ${selectedChannel === channel.id ? 'active' : ''}`}
        >
          {channel.name}
        </div>
      ))}
    </div>
  );
}


// import { useApp, CHANNELS } from '../context/AppContext';

// export function ChannelList() {
//   const { selectedChannel, setSelectedChannel } = useApp();

//   const channelPosts = document.querySelector('.channel_posts'); // para onde vai
//   const channel = document.querySelectorAll('.channel'); // onde está agora

//   channel.forEach(post => {
//       post.addEventListener('click', () => {
          
//           // Faz o scroll ir até a área de forma suave
//           channelPosts?.scrollIntoView({ 
//               behavior: 'smooth', 
//               block: 'nearest', 
//               inline: 'start' 
//           });
          
//       });
//   });

//   return (
//     <div className='channels'>
//       <h3>Canais</h3>
//       {CHANNELS.map((channel) => (
//         <div
//           key={channel.id}
//           onClick={() => setSelectedChannel(channel.id)}
//           className={`channel ${selectedChannel === channel.id ? 'active' : ''}`}
//         >
//           {channel.name}
//         </div>
//       ))}
//     </div>
//   );
// }