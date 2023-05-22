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
                <h4 className="mb-16 text-center">
                    <FormattedMessage defaultMessage="Create Your Custom Poster in 4 Easy Steps:" description="Landing page content" />
                </h4>
                <div className="max-w-md mx-auto grid grid-cols-1 gap-10 sm:grid-cols-2 md:max-w-2xl">
                    <div className="flex flex-col items-center text-center">
                        <MdOutlineStyle size={50} className="mb-4" />
                        <FormattedMessage
                            defaultMessage="{step1} Explore our template gallery and choose a poster template you like. Our designs cover a wide range of styles and themes."
                            values={{ step1: <strong><FormattedMessage defaultMessage="First: " description="Step 1" /></strong> }}
                            description="Landing page texts"
                        />
                    </div>
                    <div className="flex flex-col items-center text-center">
                        <MdOutlineAddPhotoAlternate size={50} className="mb-4" />
                        <FormattedMessage
                            defaultMessage="{step2} Upload your own image to customize the poster. It's easy to do, and you can use any photo, even one taken with your phone."
                            values={{ step2: <strong><FormattedMessage defaultMessage="Second: " description="Step 2" /></strong> }}
                            description="Landing page texts"
                        />
                    </div>
                    <div className="flex flex-col items-center text-center">
                        <RiImageEditLine size={50} className="mb-4" />
                        <FormattedMessage
                            defaultMessage="{step3} Adjust the image to your liking using our built-in editor. You can crop, resize, apply filters, and more to make it perfect for you."
                            values={{ step3: <strong><FormattedMessage defaultMessage="Third: " description="Step 3" /></strong> }}
                            description="landing-1"
                        />
                    </div>
                    <div className="flex flex-col items-center text-center">
                        <MdPhotoSizeSelectLarge size={50} className="mb-4" />
                        <FormattedMessage
                            defaultMessage="{step4} Select your preferred poster size, and you're done! Your custom poster will be printed and shipped to you in no time."
                            values={{ step4: <strong><FormattedMessage defaultMessage="Fourth: " description="Step 4" /></strong> }}
                            description="landing-2"
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
