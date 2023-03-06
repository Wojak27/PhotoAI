// create a simple nextjs page
import { GetStaticPropsContext } from 'next'
import { FormattedMessage } from 'react-intl'

export default function Terms_and_Conditions() {
    return (
        <div className='flex flex-col items-center py-8'>
            <div className='max-w-[600px] text-justify'>
                <h1>
                    <FormattedMessage
                        id="terms-and-conditions"
                        defaultMessage="Terms and Conditions"
                    />
                </h1>

                <p>
                    <FormattedMessage
                        id="general"
                        defaultMessage="These terms and conditions (the “Agreement”) govern the use of the editor (the “Service”) provided on Artsifai’s website (the “Website”) hosted on https://www.artsifai.com and https://www.artsifai.se as well as the process when you as a consumer (“you”) place an order through the Website. The Agreement is concluded between you and Artsifai AB, VATIN SE559375757701 (“Artsifai”), Bråddgatan 1, 60222 Norrköping, Sweden. If you do not consent to this Agreement, please refrain from using the Service provided on this Website."
                    />
                </p>

                <h2>
                    <FormattedMessage
                        id="contracts-and-orders"
                        defaultMessage="Contracts and Orders"
                    />
                </h2>

                <p>
                    <FormattedMessage
                        id="by-using-the-service"
                        defaultMessage="By using the Service provided on this Website and by placing an order with Artsifai, you consent to this Agreement in its entirety and further agree to the processing of your personal data in accordance with our Privacy Policy.

To make a purchase through our Website, you must be 18 years or older. Artsifai reserves the right to reject or modify individual orders, for example if you have provided incorrect personal information and/or have a record of non-payment of debt.

An order is considered as placed when you receive the order confirmation email. This email contains the details of your order. Please save it for future reference and any possible communication with us regarding your order."
                    />
                </p>

                <h2>
                    <FormattedMessage
                        id="responsibility-of-site-customers-and-visitors"
                        defaultMessage="Responsibility of site customers and visitors"
                    />
                </h2>

                <p>
                    <FormattedMessage
                        id="you-are-solely-responsible"
                        defaultMessage="You are solely responsible for ensuring that your uploaded image does not violate any law, morality or ethics. It is your responsibility to make sure that your image does not infringe on anyone’s copyright or any other right. Should you upload an image which results in any liability towards Artsifai, you shall be solely responsible for all litigation and damages.

The Service provided on this Website and its resulting products are operated on a “what you see is what you get” basis. It is your responsibility to carefully review your created posters before placing an order to ensure that their design aligns with your expectations. 

Artsifai reserves the right to limit, suspend or terminate our Service, prohibit access to our Website, delay or remove hosted content, and take technical and legal steps to keep users off the Website in case we have reason to believe that said users are creating problems, possible legal liabilities, or acting inconsistently with the letter or spirit of our policies."
                    />
                </p>

                <h2>
                    <FormattedMessage
                        id="prices-and-fees"
                        defaultMessage="Prices and Fees"
                    />
                </h2>

                <p>
                    <FormattedMessage
                        id="all-prices-on-this-website"
                        defaultMessage="All prices on this website include VAT. No additional charges will be added for payments or shipping. Artsifai reserves the right to change prices on the Website at any time."
                    />
                </p>

                <h2>
                    <FormattedMessage
                        id="payment-options-payment-terms"
                        defaultMessage="Payment Options/Payment Terms"
                    />
                </h2>
                <p>
                    <FormattedMessage
                        id="all-payments-on-this-website-are-handled"
                        defaultMessage="All payments on this website are handled by our payment solution provider Klarna. The standard payment options provided are:"
                    />
                </p>
                <ul>
                    <li>
                        <FormattedMessage
                            id="invoice"
                            defaultMessage="Invoice"
                        />
                    </li>
                    <li>
                        <FormattedMessage
                            id="direct-payments-via-bank-transfer"
                            defaultMessage="Direct payments via bank transfer"
                        />
                    </li>
                    <li>
                        <FormattedMessage
                            id="credit-or-debit-card-payments"
                            defaultMessage="Credit or debit card payments (MasterCard and Visa)"
                        />
                    </li>
                    <li>
                        <FormattedMessage
                            id="purchase-on-installments"
                            defaultMessage="Purchase on installments"
                        />
                    </li>
                </ul>
                <p>
                    <FormattedMessage
                        id="artsifai-reserves-the-right-to-not-offer-all-payment-methods-at-all-times"
                        defaultMessage="Artsifai reserves the right to not offer all payment methods at all times. The terms of Klarna can be found here: {klarnaLink}."
                        values={{
                            klarnaLink: (
                                <a
                                    href="https://www.klarna.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    www.klarna.com
                                </a>
                            )
                        }}
                    />
                </p>
                <h2>
                    <FormattedMessage
                        id="promotions-and-special-offers"
                        defaultMessage="Promotions and Special Offers"
                    />
                </h2>
                <p>
                    <FormattedMessage
                        id="artsifai-may-occasionally-run-promotions"
                        defaultMessage="Artsifai may occasionally run promotions which may include special offers with more favorable conditions, such as lower prices, for products offered on this Website than those set forth in this Agreement. Such conditions shall apply only for the duration and products specified in connection with the promotion. Artsifai reserves the right to withdraw special offers at any time. Upon withdrawal or termination of a promotion or special offer, this Agreement shall apply without amendments."
                    />
                </p>
                <h2>
                    <FormattedMessage
                        id="delivery"
                        defaultMessage="Delivery"
                    />
                </h2>
                <p>
                    <FormattedMessage
                        id="it-usually-takes-3-5-business-days"
                        defaultMessage="It usually takes 3-5 business days from the confirmation of your order to its delivery. "
                    />
                </p>
                <p>
                    <FormattedMessage
                        id="once-your-order-has-been-shipped"
                        defaultMessage="Once your order has been shipped from our printing partner, an email with a tracking number will be sent to you."
                    />
                </p>
                <p>
                    <FormattedMessage
                        id="if-your-order-is-sent-to-a-pickup-point"
                        defaultMessage="If your order is sent to a pickup point, you must pick it up within the specified time frame. Failure to do so may result in a return of the order to us. In this case, we reserve the right to charge you a fee for any additional shipping expenses and resulting administration."
                    />
                </p>
                <p>
                    <FormattedMessage
                        id="artsifai-is-responsible"
                        defaultMessage="Artsifai is responsible for the delivery to you, while you and the transport company bear the risk of a potential return to us, for example in case you do not pick up your order in time if it is sent to a pickup point."
                    />
                </p>
                <h3>
                    <FormattedMessage
                        id="delivery-delays"
                        defaultMessage="Delivery Delays"
                    />
                </h3>
                <p>
                    <FormattedMessage
                        id="delivery-shall-take-place"
                        defaultMessage="Delivery shall take place within 30 business days from the time of order confirmation unless otherwise agreed. In case the delivery is delayed due to circumstances beyond our control, Artsifai disclaims liability to you for any damage caused by the delay. Such circumstances can for example be the inability of a supplier to fulfill their obligations to us. We always do our best to inform you in case your delivery is delayed and find a satisfactory solution."
                    />
                </p>
                <p>
                    <FormattedMessage
                        id="if-a-delivery-is-delayed"
                        defaultMessage="If a delivery is delayed for more than 30 business days at no fault of you as a customer and nothing else has been agreed on, you have the right to cancel your order free of charge."
                    />

                </p>
                <h2>
                    <FormattedMessage
                        id="returns"
                        defaultMessage="Returns"
                    />
                </h2>
                <p>
                    <FormattedMessage
                        id="since-all-posters-are-custom-made"
                        defaultMessage="Since all posters are custom-made, the right for returns does not apply."
                    />
                </p>
                <h2>
                    <FormattedMessage
                        id="damaged-or-faulty-products"
                        defaultMessage="Damaged or Faulty Products"
                    />
                </h2>
                <p>
                    <FormattedMessage
                        id="in-case-your-product-is-damaged"
                        defaultMessage="In case your product is damaged when you receive it or does not correspond to the specifications of your order, please contact us through our contact form within two weeks after receiving your product. Please ensure to provide us with the following information:"
                    />
                </p>
                <ul>
                    <li>
                        <FormattedMessage
                            id="your-name"
                            defaultMessage="Your name"
                        />
                    </li>
                    <li>
                        <FormattedMessage
                            id="your-email-address"
                            defaultMessage="Your email address"
                        />
                    </li>
                    <li>
                        <FormattedMessage
                            id="your-order-number"
                            defaultMessage="Your order number"
                        />
                    </li>
                    <li>
                        <FormattedMessage
                            id="a-description-of-the-damage-or-fault"
                            defaultMessage="A description of the damage or fault"
                        />
                    </li>
                    <li>
                        <FormattedMessage
                            id="a-photo-showing-the-damage-or-fault"
                            defaultMessage="A photo/photos clearly showing the described damage or fault"
                        />
                    </li>
                </ul>
                <p>
                    <FormattedMessage
                        id="we-will-get-back-to-you"
                        defaultMessage="We will get back to you as soon as possible."
                    />
                </p>
                <h2>
                    <FormattedMessage
                        id="refunds"
                        defaultMessage="Refunds"
                    />
                </h2>
                <p>
                    <FormattedMessage
                        id="in-case-a-refund-has-been-approved"
                        defaultMessage="In case a refund has been approved by Artsifai to compensate for a damaged or faulty product (i.e., not corresponding to the specifications of your order), the refund will always be issued to the same account used when purchasing the product. All refunds are made by Klarna."
                    />
                </p>
                <h2>
                    <FormattedMessage
                        id="reservations"
                        defaultMessage="Reservations"
                    />
                </h2>
                <p>
                    <FormattedMessage
                        id="artsifai-reserves-the-right"
                        defaultMessage="Artsifai reserves the right for any errors on this Website, such as typing or image errors which may affect product descriptions or prices displayed. Artsifai reserves the right to rectify such errors at any time. If the correction of an inaccurate price or product description affects an item you have ordered, Artsifai will notify you of the adjustment and wait for your explicit approval of the corrected price and/or product specification before proceeding with the fulfillment of your order."
                    />
                </p>
                <h2>
                    <FormattedMessage
                        id="force-majeure"
                        defaultMessage="Force Majeure"
                    />
                </h2>
                <p>
                    <FormattedMessage
                        id="in-case-of-events-beyond-artsifais-control"
                        defaultMessage="In case of events beyond Artsifai’s control, e.g., natural disasters, acts of war, general labor disputes or government decisions, which could not reasonably have been foreseen and make it infeasible to fulfill the agreements entered into and promises made by Artsifai, Artsifai shall be released from its obligation to fulfill the obligations set forth in said agreements and promises."
                    />

                </p>
                <h2>
                    <FormattedMessage
                        id="changes-to-this-agreement"
                        defaultMessage="Changes to This Agreement"
                    />
                </h2>
                <p>
                    <FormattedMessage
                        id="artsifai-reserves-the-right-to-update"
                        defaultMessage="Artsifai reserves the right to update this Agreement at any time. All updates will be published on this Website and will apply once a customer accepts them in connection with a purchase or the use of the Service provided on this Website."
                    />
                </p>
                <h2>
                    <FormattedMessage
                        id="severability"
                        defaultMessage="Severability"
                    />
                </h2>
                <p>
                    <FormattedMessage
                        id="in-the-event-any-provision"
                        defaultMessage="In the event any provision of this Agreement is determined to be void or unenforceable, such determination shall not affect the remainder of this Agreement, which shall continue to be in force."
                    />
                </p>
                <h2>
                    <FormattedMessage
                        id="disagreements-and-disputes"
                        defaultMessage="Disagreements and Disputes"
                    />
                </h2>
                <p>
                    <FormattedMessage
                        id="any-disputes-and-disagreements"
                        defaultMessage="Any disputes and disagreements shall in the first instance be resolved in consultation with Artsifai directly."
                    />
                </p>
                <p>
                    <FormattedMessage
                        id="if-a-dispute-cannot-be-resolved"
                        defaultMessage="If a dispute cannot be resolved with Artsifai directly, Artsifai complies with the decisions of the Swedish National Board for Consumer Complaints or the corresponding authority in other countries."
                    />
                </p>
                <p>
                    <FormattedMessage
                        id="you-can-find-more-information"
                        defaultMessage="You can find more information about your rights as a consumer on the website of ARN (Allmänna Reklamationsnämnden) {arnLink} as well as on the website of The Swedish Consumer Agency (Konsumentverket) {konsumentverketLink}. You can also turn to the EU for help in resolving disputes when shopping online at {euLink}."
                        values={{
                            arnLink: (
                                <a
                                    href="http://www.arn.se/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    http://www.arn.se/
                                </a>
                            ),
                            konsumentverketLink: (
                                <a
                                    href="http://www.konsumentverket.se/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    http://www.konsumentverket.se/
                                </a>
                            ),
                            euLink: (
                                <a
                                    href="http://ec.europa.eu/odr"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    http://ec.europa.eu/odr
                                </a>
                            )
                        }}
                    />
                </p>

            </div>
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
