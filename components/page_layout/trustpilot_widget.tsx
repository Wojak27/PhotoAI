import React from 'react';
import { Carousel } from 'antd';
import { SiTrustpilot } from 'react-icons/si';
import { FormattedMessage } from 'react-intl';

const contentStyle: React.CSSProperties = {
    margin: 0,
    height: '160px',
    color: '#fff',
    lineHeight: '160px',
    textAlign: 'center',
    background: '#364d79',
};


interface Comment {
    text: React.ReactNode;
    author: string;
}

const TrustpilotWidget: React.FC = () => {
    const comments: Comment[] = [
        {
            text: <FormattedMessage
                defaultMessage="My key reason for choosing Artsifai were the customization options. If you're looking to artfully display your memories, I highly recommend it."
                description="Review Noah" />, author: "Noah"
        },
        {
            text: <FormattedMessage
                defaultMessage="I love the idea of combining the beauty of art prints with personal photos. The process of creating a poster is super easy and the print quality is great!"
                description="Review Lisa" />, author: "Lisa"
        },
        {
            text: <FormattedMessage
                defaultMessage="The poster I created was a beautiful and much appreciated present - will order more in the future!"
                description="Review Filip" />, author: "Filip"
        },
    ];
    const getTrustpilotStars = () => (
        <div className='flex flex-row align-middle justify-center p-3 gap-1'>
            {[...Array(5)].map((_, i) => (
                <div key={i} className='w-8 h-8 bg-green-600 grid place-items-center'>
                    <SiTrustpilot key={i} className="w-5 h-5 text-white fill-current" />
                </div>
            ))}
        </div>
    )
    return <>
        <Carousel arrows infinite={false} dots={false}>
            <div className="w-full flex-shrink-0 text-center">
                {getTrustpilotStars()}
                <h2 className="text-2xl font-bold mb-2">"{comments[0].text}"</h2>
                <p className="text-gray-600 uppercase">{comments[0].author}</p>
            </div>
            <div className="w-full flex-shrink-0 text-center">
                {getTrustpilotStars()}
                <h2 className="text-2xl font-bold mb-2">"{comments[1].text}"</h2>
                <p className="text-gray-600 uppercase">{comments[1].author}</p>
            </div>
            <div className="w-full flex-shrink-0 text-center">
                {getTrustpilotStars()}
                <h2 className="text-2xl font-bold mb-2">"{comments[2].text}"</h2>
                <p className="text-gray-600 uppercase">{comments[2].author}</p>
            </div>

        </Carousel>
    </>
};

export default TrustpilotWidget;