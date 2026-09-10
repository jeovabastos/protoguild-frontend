import React from 'react';

interface OpenGraphCardProps {
  og_url?: string | null;
  og_title?: string | null;
  og_description?: string | null;
  og_image?: string | null;
}

export const OpenGraphCard: React.FC<OpenGraphCardProps> = ({
  og_url,
  og_title,
  og_description,
  og_image,
}) => {
  // Se não houver ao menos um link associado, não renderiza nada
  if (!og_url) return null;

  // Extrai o nome do domínio (ex: youtube.com) para exibir no topo do card
  const domainName = (() => {
    try {
      return new URL(og_url).hostname.replace('www.', '');
    } catch {
      return og_url;
    }
  })();

  return (
    <a
      href={og_url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()} // Impede que o clique no card abra/selecione o post
      className='openGraph'
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#313338')}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2b2d31')}
    >
      <div className='openGraph_content'>
        {/* Nome do Domínio / Fonte */}
        <span>
          {domainName}
        </span>

        {/* Título da Página */}
        {og_title && (
          <h4>
            {og_title}
          </h4>
        )}

        {/* Descrição */}
        {og_description && (
          <p>
            {og_description}
          </p>
        )}
      </div>

      {/* Imagem de Thumbnail */}
      {og_image && (
        <div className='openGraph_content_img_area'>
          <img
            src={og_image}
            alt={og_title || 'Preview image'}
            onError={(e) => {
              // Esconde a imagem caso ela falhe ao carregar
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      )}
    </a>
  );
};