// create a simple nextjs page
import { GetStaticPropsContext } from 'next'
import { FormattedMessage } from 'react-intl'

export default function PrivacyPolicyPage() {
    return (

        <div className=" mx-auto px-4 max-w-[600px] text-justify py-8">
            <h2><FormattedMessage defaultMessage="Privacy Policy" /></h2>
            <p>
                <FormattedMessage
                    defaultMessage="This privacy policy will explain how our organization, Artsifai AB (also referred to as “we”, “us” and “Artsifai”), collects, stores and processes the personal data we collect from you when you use our website and make a purchase from us. Personal data means any information that can be directly or indirectly related to a living individual, such as names, email addresses or photos of people."
                />
            </p>

            <h3><FormattedMessage  defaultMessage="Personal Data" /></h3>
            <p>
                <strong>
                    <FormattedMessage
                        
                        defaultMessage="What personal data do we collect and why?"
                    />
                </strong>
            </p>
            <p>
                <FormattedMessage
                    
                    defaultMessage="Artsifai collects personal data in several ways when you use our website as well as when you make a purchase from us. We care about your privacy and always strive to keep the collection of personal data to the minimum required to fulfill your order and make sure our website offers the best possible user experience."
                />
            </p>
            <p>
                <FormattedMessage
                    defaultMessage="Below you can find an overview of the personal data we collect, how we collect it and on which legal basis. We will never use your personal data for any other purpose than what is specified here."
                />
            </p>

            <p>
                <em>
                    <FormattedMessage
                        defaultMessage="When you browse our website:"
                    />
                </em>
            </p>
            <ul>
                <li>
                    <FormattedMessage
                        defaultMessage="City"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Latitude (of city)"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Longitude (of city)"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Browser minor version"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Browser User-Agent string"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Device brand"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Device model"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Device name"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Operating system minor version"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Platform minor version"
                    />
                </li>
            </ul>
            <p>
                <em>
                    <FormattedMessage
                        defaultMessage="Screen resolution"
                    />
                </em>
            </p>
            <p>
                <FormattedMessage
                    defaultMessage="This information is collected with the help of Google Analytics if you allow all cookies (not otherwise) and processed on the basis of your consent."
                />
            </p>

            <p>
                <em>
                    <FormattedMessage
                        defaultMessage="When you make a purchase:"
                    />
                </em>
            </p>
            <ul>
                <li>
                    <FormattedMessage
                        defaultMessage="Your first and last name"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Your email address"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Your address"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Your phone number"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Your image to be printed which may be personal information if it is an image of a person"
                    />
                </li>
            </ul>
            <p>
                <FormattedMessage
                    defaultMessage="This is all the information Artsifai collects from you when you enter it and processes it on a contractual basis to fulfill your order. Our payment solution provider Klarna may collect additional personal information in accordance with their Privacy Policy, however we do not have access to this information."
                />
            </p>

            <p>
                <em>
                    <FormattedMessage
                        defaultMessage="When you submit a request through our contact form:"
                    />
                </em>
            </p>
            <ul>
                <li>
                    <FormattedMessage
                        defaultMessage="Your first and last name"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Your email address"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Your order number"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Any personal information you may share with us in your message"
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="Any images you may attach to your message which display people"
                    />
                </li>
            </ul>
            <p>
                <FormattedMessage
                    defaultMessage="This information is collected when you manually enter it and processed on the basis of consent. It is necessary for us to help you with, e.g., any issues regarding your order."
                />
            </p>

            <h3><FormattedMessage  defaultMessage="How do we transfer and store your personal data?" /></h3>
            <p>
                <FormattedMessage
                    defaultMessage="We store all data on servers in Europe and use SSL or TSL encryption for transferring data. We only store your personal data as long as necessary unless you have explicitly provided us with personal information, such as your email address, to receive marketing materials like our newsletter (You can unsubscribe at any time).
When you upload an image and save your project without making a purchase, we will store your image for 7 days after you last revisited your project and then delete it. In case of a purchase, we store your image for 60 days to ensure that there’s enough time for you to receive your poster and ensure you are happy with it." />
            </p>
            <h3><FormattedMessage  defaultMessage="Which parties have access to your personal data?" /></h3>
            <p>
                <FormattedMessage
                    defaultMessage="We share personal data to pursue our legitimate interest to maintain and develop our business, however only with the following parties. The handling of that personal data is regulated by their privacy policies, which you can find linked below."
                />
            </p>
            <ul>
                <li>
                    <strong>
                        <FormattedMessage  defaultMessage="Google Ireland Ltd" />
                    </strong><br />
                    <FormattedMessage
                        defaultMessage="Gordon House,
            Barrow Street,
            Dublin 4, Dublin
            D04 E5W5
            https://policies.google.com/technologies/partner-sites"
                    />
                </li>
                <li>
                    <strong>
                        <FormattedMessage  defaultMessage="Klarna Bank AB" />
                    </strong><br />
                    <FormattedMessage
                        defaultMessage="Sveavägen 46
            111 34 Stockholm
            https://www.klarna.com/international/privacy-policy/"
                    />
                </li>
                <li>
                    <strong>
                        <FormattedMessage  defaultMessage="Gelato Sweden AB" />
                    </strong><br />
                    <FormattedMessage
                        defaultMessage="Norrlandsgatan 10
            111 43 Stockholm
            https://www.gelato.com/en-US/legal/privacy"
                    />
                </li>
            </ul>
            <h3><FormattedMessage  defaultMessage="What are your data protection rights?" /></h3>
            <p>
                <FormattedMessage
                    defaultMessage="We would like to make sure that you are fully aware of all of your data protection rights. Every user is entitled to the following:"
                />
            </p>
            <ul>
                <li>
                    <FormattedMessage
                        defaultMessage="The right to access – You have the right to request copies of your personal data. We may charge you a small fee for this service."
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="The right to rectification – You have the right to request that we correct any information you believe is inaccurate. You also have the right to request completion of the information you believe is incomplete."
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="The right to erasure – You have the right to request that we erase your personal data, under certain conditions."
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="The right to restrict processing – You have the right to request that we restrict the processing of your personal data, under certain conditions."
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="The right to object to processing – You have the right to object to our processing of your personal data, under certain conditions."
                    />
                </li>
                <li>
                    <FormattedMessage
                        defaultMessage="The right to restrict processing – You have the right to request that we restrict the processing of your personal data, under certain conditions.
The right to object to processing – You have the right to object to our processing of your personal data, under certain conditions.
The right to data portability – You have the right to request that we transfer the data that we have collected to another organization, or directly to you, under certain conditions.
If you make a request, we have one month to respond to you. If you would like to exercise any of these rights, please contact us through our support page"
                    />
                </li>
            </ul>
            <h1>

                <FormattedMessage  defaultMessage="Cookies" />
            </h1>
            <h3>
                <FormattedMessage  defaultMessage="What are cookies?" />
            </h3>
            <p>
                <FormattedMessage  defaultMessage='The term "cookie" refers to a small data file consisting solely of a set of text information that the site transmits to the web browser located on your computer’s hard drive, either temporarily throughout your visit, or sometimes for longer periods depending on the type of cookie. There are strictly necessary cookies, which are needed for the website to function as intended, and non-essential cookies, which track user activity on the website and help to understand user behavior.' />
            </p>
            <h3>
                <FormattedMessage  defaultMessage="What kind of cookies do we use and why?" />
            </h3>
            <p>
                <FormattedMessage  defaultMessage="Our website uses some strictly necessary cookies to function as intended. When you allow all cookies, Google Analytics will place some additional cookies in your web browser to generate statistics about how users interact with our website. This helps us to optimize our service." />
            </p>
            <h3>
                <FormattedMessage  defaultMessage="How to manage cookies" />
            </h3>
            <p>
                <FormattedMessage  defaultMessage="You can set your browser to not accept cookies and have the option to remove cookies from your browser. However, in a few cases, some of our website features may not function as a result." />
            </p>
            <h2>
                <FormattedMessage  defaultMessage="Additional information:" />
            </h2>
            <p>
                <h4>
                    <FormattedMessage  defaultMessage="Changes to our privacy policy" />
                </h4>
                <FormattedMessage  defaultMessage="We keep our privacy policy under regular review and place any updates on this web page. This privacy policy was last updated on February 12th, 2023." />
            </p>
            <h4>
                <FormattedMessage  defaultMessage="How to contact us" />
            </h4>
            <p>
                <FormattedMessage  defaultMessage='If you have any questions about our privacy policy, the data we hold about you, or you would like to exercise one of your data protection rights, you can contact us through our support page' />
            </p>
            <h4>
                <FormattedMessage  defaultMessage="How to contact the appropriate authority" />
            </h4>
            <p>
                <FormattedMessage  defaultMessage='Should you wish to report a complaint or if you feel that we have not addressed your concern in a satisfactory manner, you may contact the {swedish_data_protection_agency}.' values={{ swedish_data_protection_agency: <a href="https://www.datainspektionen.se/in-english/contact-us/" target="_blank" rel="noopener noreferrer">Swedish Data Protection Agency</a> }} />
            </p>




        </div>

    )
}

export const getStaticProps = async (context: GetStaticPropsContext) => {
    return {
        props: {
            // will be passed to the page component as props
        },
        revalidate: 60,
    }
}
