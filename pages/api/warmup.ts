// pages/api/warmup.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import axios from 'axios';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const url = '/compute/warmup';
  
  // Fire-and-Forget the external request
  axios({
    method: 'GET', // or use req.method if method should be dynamic
    url: url
  }).then(response => {
    console.log('Warmup request sent successfully');
  }).catch(error => {
    console.error('Error sending warmup request:', error);
  });

  // Immediately respond to the client
  res.status(200).json({ message: 'Warmup request initiated' });
}
