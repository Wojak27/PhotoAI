// create a simple nextjs page
import { GetStaticPropsContext } from 'next'
import { FormattedMessage } from 'react-intl'

export default function Terms_and_Conditions() {
    return (
        <div className='flex flex-col items-center py-8'>
            <div className='max-w-[1000px]'>
                <h1>Terms and Conditions</h1>
                <h3>General</h3>
                <p>These terms and conditions (the “Agreement”) govern the use of the editor (the “Service”) provided on Artsifai’s website (the “Website”) hosted on <a href="https://www.artsifai.com">https://www.artsifai.com</a> and <a href="https://www.artsifai.se">https://www.artsifai.se</a> as well as the process when you as a consumer (“you”) place an order through the Website. The Agreement is concluded between you and Artsifai AB, VATIN SE559375757701 (“Artsifai”), Bråddgatan 1, 60222 Norrköping, Sweden. If you do not consent to this Agreement, please refrain from using the Service provided on this Website.</p>
                <h3>Contracts and Orders</h3>
                <p>By using the Service provided on this Website and by placing an order with Artsifai, you consent to this Agreement in its entirety and further agree to the processing of your personal data in accordance with our Privacy Policy.</p>
                <p>To make a purchase through our Website, you must be 18 years or older. Artsifai reserves the right to reject or modify individual orders, for example if you have provided incorrect personal information and/or have a record of non-payment of debt.</p>
                <p>An order is considered as placed when you receive the order confirmation email. This email contains the details of your order. Please save it for future reference and any possible communication with us regarding your order.</p>
                <h2>Responsibility of site customers and visitors</h2>
                <p>You are solely responsible for ensuring that your uploaded image does not violate any law, morality or ethics. It is your responsibility to make sure that your image does not infringe on anyone’s copyright or any other right. Should you upload an image which results in any liability towards Artsifai, you shall be solely responsible for all litigation and damages.</p>
                <p>The Service provided on this Website and its resulting products are operated on a “what you see is what you get” basis. It is your responsibility to carefully review your created posters before placing an order to ensure that their design aligns with your expectations.</p>
                <p>Artsifai reserves the right to limit, suspend or terminate our Service, prohibit access to our Website, delay or remove hosted content, and take technical and legal steps to keep users off the Website in case we have reason to believe that said users are creating problems, possible legal liabilities, or acting inconsistently with the letter or spirit of our policies.</p>
                <h2>Prices and Fees</h2>
                <p>All prices on this website include VAT. No additional charges will be added for payments or shipping. Artsifai reserves the right to change prices on the Website at any time.</p>
                <h2>Payment Options/Payment Terms</h2>
                <p>All payments on this website are handled by our payment solution provider Klarna. The standard payment options provided are:</p>
                <ul>
                    <li>Invoice</li>
                    <li>Direct payments via bank transfer</li>
                    <li>Credit or debit card payments (MasterCard and Visa)</li>
                    <li>Purchase on installments</li>
                </ul>
                <p>Artsifai reserves the right to not offer all payment methods at all times. The terms of Klarna can be found here: <a href="www.klarna.com">www.klarna.com</a>.</p>
                <h2>Promotions and Special Offers</h2>
                <p>Artsifai may occasionally run promotions which may include special offers with more favorable conditions, such as lower prices, for products offered on this Website than those set forth in this Agreement. Such conditions shall apply only for the duration and products specified in connection with the promotion. Artsifai reserves the right to withdraw special offers at any time. Upon withdrawal or termination of a promotion or special offer, this Agreement shall apply without amendments.</p>

                <h2>Delivery</h2>
                <p>It usually takes 3-5 business days from the confirmation of your order to its delivery. Once your order has been shipped from our printing partner, an email with a tracking number will be sent to you.</p>
                <p>If your order is sent to a pickup point, you must pick it up within the specified time frame. Failure to do so may result in a return of the order to us. In this case, we reserve the right to charge you a fee for any additional shipping expenses and resulting administration. Artsifai is responsible for the delivery to you, while you and the transport company bear the risk of a potential return to us, for example in case you do not pick up your order in time if it is sent to a pickup point.</p>
                <h3>Delivery delays</h3>
                <p>Delivery shall take place within 30 business days from the time of order confirmation unless otherwise agreed. In case the delivery is delayed due to circumstances beyond our control, Artsifai disclaims liability to you for any damage caused by the delay. Such circumstances can for example be the inability of a supplier to fulfill their obligations to us. We always do our best to inform you in case your delivery is delayed and find a satisfactory solution.</p>
                <p>If a delivery is delayed for more than 30 business days at no fault of you as a customer and nothing else has been agreed on, you have the right to cancel your order free of charge.</p>
                <h2>Returns</h2>
                <p>Since all posters are custom-made, the right for returns does not apply.</p>
                <h2>Damaged or faulty products</h2>
                <p>In case your product is damaged when you receive it or does not correspond to the specifications of your order, please contact us through our contact form within two weeks after receiving your product. Please ensure to provide us with the following information:</p>
                <ul>
                    <li>Your name</li>
                    <li>Your email address</li>
                    <li>Your order number</li>
                    <li>A description of the damage or fault</li>
                    <li>A photo/photos clearly showing the described damage or fault</li>
                </ul>
                <p>We will get back to you as soon as possible.</p>
                <h2>Refunds</h2>
                <p>In case a refund has been approved by Artsifai to compensate for a damaged or faulty product (i.e., not corresponding to the specifications of your order), the refund will always be issued to the same account used when purchasing the product. All refunds are made by Klarna.</p>
                <h2>Reservations</h2>
                <p>Artsifai reserves the right for any errors on this Website, such as typing or image errors which may affect product descriptions or prices displayed. Artsifai reserves the right to rectify such errors at any time. If the correction of an inaccurate price or product description affects an item you have ordered, Artsifai will notify you of the adjustment and wait for your explicit approval of the corrected price and/or product specification before proceeding with the fulfillment of your order.</p>
                <h2>Force Majeure</h2>
                <p>In case of events beyond Artsifai’s control, e.g., natural disasters, acts of war, general labor disputes or government decisions, which could not reasonably have been foreseen and make it infeasible to fulfill the agreements entered into and promises made by Artsifai, Artsifai shall be released from its obligation to fulfill the obligations set forth in said agreements and promises.</p>
                <h2>Changes to this Agreement</h2>
                
                <p>Artsifai reserves the right to update this Agreement at any time. All updates will be published on  2023-02-05 </p>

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
