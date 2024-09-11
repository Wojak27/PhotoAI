import React, { FC } from 'react';
import { SiGumtree, SiKlarna } from 'react-icons/si';
import { FiTruck } from 'react-icons/fi';
import { TiLeaf } from 'react-icons/ti';
import { ImTruck } from 'react-icons/im';
import { FaLeaf } from 'react-icons/fa';
import { FormattedMessage } from 'react-intl';
import { HiOutlineCheckCircle } from 'react-icons/hi';

interface FeatureProps {
  title: string | JSX.Element;
  description: string | JSX.Element;
}

const Feature: FC<FeatureProps> = ({ children, title, description }) => {
  return (
    <div className='p-2 md:p-4 flex flex-col items-center justify-start gap-2 text-center'>
      <div className='p-1 flex items-center justify-start gap-2 w-full md:text-lg text-sm flex-col'>
        {children}
        <b className='block w-full align-middle'>{title}</b>
      </div>
      <span>{description}</span>
    </div>
  );
};

const LandingFeatures = () => {
  return (
    <div className="flex flex-row justify-between items-center h-full md:h-56 ">
      <div className="grid grid-cols-2 md:grid-cols-4 mb:h-46  gap-2 w-full text-center">
        <Feature title={<FormattedMessage id="YqQvfW" defaultMessage="Klarna checkout" />} description={<FormattedMessage id="dZ6Uth" defaultMessage="We use Klarna Checkout for secure and smooth payments" />} >
          <HiOutlineCheckCircle size={40} className='align-middle' />
        </Feature>
        <Feature title={<FormattedMessage id="blGyB8" defaultMessage="Fast Delivery" />} description={<FormattedMessage id="KtTnkM" defaultMessage="Delivered to you between 3-5 days, always in sturdy packaging" />} >
          <HiOutlineCheckCircle size={40} className='align-middle' />
        </Feature>
        <Feature title={<FormattedMessage id="kuN7Y1" defaultMessage="FSC certified" />} description={<FormattedMessage id="hIuNnp" defaultMessage="We use FSC certified premium paper (200 g/m²)" />} >
          <HiOutlineCheckCircle size={40} className='align-middle' />
        </Feature>
        <Feature title={<FormattedMessage id="hvJUGg" defaultMessage="Locally printed" />} description={<FormattedMessage id="vz8Wpj" defaultMessage="Printed close to you to reduce carbon footprint" />} >
          <HiOutlineCheckCircle size={40} className='align-middle' />
        </Feature>
      </div>
    </div>




  );
};

export default LandingFeatures;
