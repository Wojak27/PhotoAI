import { motion, useInView } from 'framer-motion';
import CSS from 'csstype';
import React, { ReactNode, useRef, useState } from 'react'
import Image from 'next/image';
import { FormattedMessage } from 'react-intl';
import Link from 'next/link';

export default function ParalaxCard({
    imagePath, overlayingImagePath, transitionDuration, reversed, text, link }: {
        imagePath: string, overlayingImagePath: string, transitionDuration?: number, reversed?: boolean, text?: ReactNode, link?: string,
        // transitionAnimation?:CSS.PropertyValue<Animation>
    }) {
    const ref = useRef(null)
    const inView = useInView(ref, {
        once: false,
        margin: "0px 50% 0px 0px"
    });

    const [mouseOver, setMouseOver] = useState<boolean>(false)
    return (
        <motion.div className='flex flex-column justify-content-end relative  h-[400px]'
            onMouseOver={(e) => setMouseOver(true)}
            onMouseOut={(e) => setMouseOver(false)}
            ref={ref}
            style={{
                backgroundImage: `url(${imagePath})`, backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover"
            }}>
            <div className='grid place-items-center w-full  bg-white p-2 overflow-hidden relative ' style={{ zIndex: "1", bottom: "0" }}>
                <h5>
                    {text ? text : "Landscapes"}
                </h5>
                <Link href={link || "/gallery"} scroll={true}>
                    <a className='text-black'>
                        <FormattedMessage
                            id="artsifai_design.paralax_card.see_more"
                            defaultMessage="See more"
                            description="See more"
                        />
                    </a>
                </Link>
            </div>
            <motion.div
                className={` ${reversed ? "itemFramerUp" : "itemFramerDown"} overflow-hidden absolute ${(inView && !mouseOver) ? "inView" : ""}`}
                style={{
                    top: 0,
                    bottom: 0,
                    width: "100%",
                    transitionDuration: transitionDuration ? `${transitionDuration}s` : "1s",
                    transitionDelay: mouseOver ? "0s" : "initial"
                }}
            >
                <div className={`${reversed ? "itemFramerUp" : "itemFramerDown"} absolute ${(inView && !mouseOver) ? "inView" : ""}`}
                    style={{
                        top: 0,
                        bottom: 0,
                        height: "400px",
                        width: "100%",
                        backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover",
                    }} >
                    <Image src={overlayingImagePath} layout="fill" objectFit='cover' alt="Illustration of a stylish poster" />
                </div>
            </motion.div>
        </motion.div>
    )
}
