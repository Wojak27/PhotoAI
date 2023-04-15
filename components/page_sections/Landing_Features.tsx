import React, { FC } from 'react';
import { SiGumtree, SiKlarna } from 'react-icons/si';
import { FiTruck } from 'react-icons/fi';
import { TiLeaf } from 'react-icons/ti';

interface FeatureProps {
  title: string;
  description: string;
}

const Feature: FC<FeatureProps> = ({ children, title, description }) => {
  return (
    <div className='p-4 flex flex-col items-center justify-center gap-0 text-center'>
      <div className='p-1 flex items-center justify-start gap-0 w-full'>
        {children}
        <b className='px-10 block w-full align-middle'>{title}</b>
      </div>
      <span>{description}</span>
    </div>
  );
};

const LandingFeatures = () => {
  return (
    <div className="flex flex-row justify-between items-center h-full md:h-80">
      <div className="grid grid-cols-2 md:grid-cols-4 mb:h-56 mb-10 gap-2 w-full text-center">
        <Feature title="FSC certified" description="We use FSC certified premium paper (200 g/m²)">
          <SiGumtree size={30} className='align-middle' />
        </Feature>
        <Feature title="Free shipping" description="Always free shipping in sturdy packaging">
          <FiTruck size={30} className='align-middle' />
        </Feature>
        <Feature title="Locally printed" description="Printed close to you to reduce carbon footprint">
          <TiLeaf size={30} className='align-middle' />
        </Feature>
        <Feature title="Klarna Checkout" description="We use Klarna Checkout for secure and smooth payments">
          <SiKlarna size={30} className='align-middle' />
        </Feature>
      </div>
    </div>
  );
};

export default LandingFeatures;
