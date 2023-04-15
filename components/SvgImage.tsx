// components/SvgImage.tsx
import React from 'react';

interface SvgImageProps {
  url: string;
  width?: string;
  height?: string;
  className?: string;
  alt?: string;
}

const SvgImage: React.FC<SvgImageProps> = ({ url, width, height, className, alt }) => {
  return (
    <img
      src={url}
      width={width}
      height={height}
      className={className}
      alt={alt}
      style={{ display: 'inline-block' }}
    />
  );
};

SvgImage.defaultProps = {
  width: '100',
  height: '100',
  className: '',
  alt: 'SVG image',
};

export default SvgImage;
