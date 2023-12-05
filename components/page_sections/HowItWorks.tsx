import Image from 'next/image'
import React from 'react'
import { MdOutlineAddPhotoAlternate, MdOutlineStyle, MdPhotoSizeSelectLarge } from 'react-icons/md'
import { RiImageEditLine } from 'react-icons/ri'
import { FormattedMessage } from 'react-intl'

export default function HowItWorks() {
    return (
        <div className="grid place-items-center">
            <div
                className="grid place-items-center px-4 md:px-0"
                style={{ width: '100%', textAlign: 'justify' }}
            >
                <div className=' text-gray-50'>

                    <h4 className="my-8 text-center">
                        <FormattedMessage defaultMessage="Create Your Custom Poster in 4 Easy Steps:" description="Landing page content" />
                    </h4>
                    {/* <div className="max-w-md mx-auto grid grid-cols-1 gap-10 sm:grid-cols-2 md:max-w-2xl"> */}
                    <div className='flex flex-col gap-4 max-w-3xl  py-4'>
                        <div className="flex md:flex-row flex-col">
                            <div className='flex items-center flex-col justify-center text-justify aspect-w-1 aspect-h-1 p-12 flex-1'>
                                <FormattedMessage
                                    defaultMessage="{step1} Explore our template gallery and choose a poster template you like. Our designs cover a wide range of styles and themes."
                                    values={{ step1: <h2><FormattedMessage defaultMessage="First: " description="Step 1" /></h2> }}
                                    description="Landing page texts"
                                />
                            </div>
                            <div className="aspect-w-1 aspect-h-1 flex justify-center items-center flex-1">
                                <Image src="/step1.jpg" height={300} width={300} alt={'step1'} className='rounded-3xl m-2' />
                            </div>

                        </div>
                        <div className="flex md:flex-row-reverse flex-col flex-wrap">
                            <div className='flex items-center flex-col justify-center text-justify aspect-w-1 aspect-h-1 p-12 flex-1'>
                                <FormattedMessage
                                    defaultMessage="{step2} Upload your own image to customize the poster. It's easy to do, and you can use any photo, even one taken with your phone."
                                    values={{ step2: <h2><FormattedMessage defaultMessage="Second: " description="Step 2" /></h2> }}
                                    description="Landing page texts"
                                />
                            </div>
                            <div className="aspect-w-1 aspect-h-1 flex justify-center items-center flex-1">
                                <Image src="/step2.jpg" height={300} width={300} alt={'step2'} className='rounded-3xl m-2' />
                            </div>

                        </div>
                        <div className="flex md:flex-row flex-col">
                            <div className='flex items-center flex-col justify-center text-justify aspect-w-1 aspect-h-1  p-12 flex-1'>
                                <FormattedMessage
                                    defaultMessage="{step3} Adjust the image to your liking using our built-in editor. You can crop, resize, apply filters, and more to make it perfect for you."
                                    values={{ step3: <h2><FormattedMessage defaultMessage="Third: " description="Step 3" /></h2> }}
                                    description="landing-1"
                                />
                            </div>
                            <div className="aspect-w-1 aspect-h-1 flex justify-center items-center flex-1">
                                <Image src="/step3.jpg" height={300} width={300} alt={'step3'} className='rounded-3xl m-2' />
                            </div>

                        </div>
                        <div className="flex md:flex-row-reverse flex-col ">
                            <div className='flex items-center flex-col justify-center text-justify aspect-w-1 aspect-h-1 p-12 flex-1'>
                                <FormattedMessage
                                    defaultMessage="{step4} Select your preferred poster size, and you're done! Your custom poster will be printed and shipped to you in no time."
                                    values={{ step4: <h2><FormattedMessage defaultMessage="Fourth: " description="Step 4" /></h2> }}
                                    description="landing-2"
                                />
                            </div>
                            <div className="aspect-w-1 aspect-h-1 flex justify-center items-center flex-1">
                                <Image src="/step4.jpg" height={300} width={300} alt={'step4'} className='rounded-3xl m-2' />
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
