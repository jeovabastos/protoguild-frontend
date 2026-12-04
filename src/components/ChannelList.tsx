import { useApp, CHANNELS } from '../context/AppContext';
import { SubscribeBox } from './SubscribeBox';

export function ChannelList() {
  const { selectedChannel, setSelectedChannel, me, isAuthenticating, signInWithGoogle, signOut } = useApp();

  // Scroll até a tela do meio (layout mobile)
  const scrollToChannelPosts = () => {
    document.querySelector('.channel_posts')?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  };

  const handleSelectChannel = (channelId: string) => {
    setSelectedChannel(channelId);
    scrollToChannelPosts();
  };

  // Cargo mais alto do usuário (a lista já vem ordenada por position)
  const topRole = me?.roles[0];

  return (
    <div className='channels'>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>ProtoGuild</h2>

        {isAuthenticating ? null : me ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
            <span style={{ color: topRole?.color ?? undefined }}>{me.displayName}</span>
            <button onClick={signOut}>Sair</button>
          </div>
        ) : (
          <button onClick={signInWithGoogle}>Entrar com Google</button>
        )}
      </header>

      <SubscribeBox />

      <h3>Canais</h3>
      {CHANNELS.map((channel) => (
        <div
          key={channel.id}
          onClick={() => handleSelectChannel(channel.id)}
          className={`channel ${selectedChannel === channel.id ? 'active' : ''}`}
        >
          {channel.name}
        </div>
      ))}
    </div>
  );
}
