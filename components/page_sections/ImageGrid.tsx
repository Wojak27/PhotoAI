import React, { FC, MouseEvent } from 'react';
import Image from 'next/legacy/image';

interface ImageGridProps {
  imageUrls: string[];
  alts: string[];
}

const handleMouseEnter = (e: MouseEvent<HTMLDivElement>) => {
  const element = e.currentTarget.lastElementChild as HTMLElement;
  if (element) {
    element.style.opacity = '0.5';
  }
};

const handleMouseLeave = (e: MouseEvent<HTMLDivElement>) => {
  const element = e.currentTarget.lastElementChild as HTMLElement;
  if (element) {
    element.style.opacity = '0';
  }
};

const ImageGrid: FC<ImageGridProps> = ({ imageUrls, alts }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full md:h-[45vh]">
      {imageUrls.map((url, index) => (
        <div
          key={index}
          className="w-full relative group h-[50vh] md:h-full"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <Image src={url} alt={alts[index]} layout="fill" objectFit="contain" />
          <div className="absolute inset-0 bg-black opacity-0 transition duration-300 ease-in-out"></div>
        </div>
      ))}
    </div>
  );
};

export default ImageGrid;
