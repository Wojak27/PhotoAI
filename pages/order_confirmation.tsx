import store from "@redux/store"
import axios from "axios";
import { NextPage } from "next"
import { useEffect } from "react";
import { useRouter } from 'next/router';
import { setRedux_CartState } from "@redux/reducers/cart.slice";
import axios_ from "@functions/axios";
import { BACKEND_PATH } from "@constants/routes";

export const API_Cart_GetKlarnaConfirmationIFrame = async (orderID: string): Promise<string | boolean> => {
    try {

        const klarnaIframeRequest = await axios_.get(BACKEND_PATH.GET_KLARNA_CONFIRMATION_IFRAME  + `/${orderID}`)
        return klarnaIframeRequest.data.iframe
    } catch (e) {
        console.log("Error occured while fetching Iframe")
        return false
    }

}

const OrderConfirmation: NextPage = () => {
    const router = useRouter()
    useEffect(() => {
        console.log("router", router)
        const orderID = router.query.klarna_order_id as string
        if (!orderID) {
            router.push("/")
        }
        API_Cart_GetKlarnaConfirmationIFrame(orderID!).then((res: string | boolean) => {
            var checkoutContainer = document.getElementById('my-checkout-container')
            if (!checkoutContainer || !res || typeof res !== "string") {
                // return router.push("/")
                return
            }
            // @ts-ignore
            const innerHTML = res
            checkoutContainer.innerHTML = innerHTML
                .replace(/\\"/g, '"')
                .replace(/\\n/g, '')
            var scriptsTags = checkoutContainer.getElementsByTagName('script')
            for (var i = 0; i < scriptsTags.length; i++) {
                var parentNode = scriptsTags[i].parentNode
                if (!parentNode) return
                var newScriptTag = document.createElement('script')
                newScriptTag.type = 'text/javascript'
                newScriptTag.text = scriptsTags[i].text
                parentNode.removeChild(scriptsTags[i])
                parentNode.appendChild(newScriptTag)
            }
            setRedux_CartState({
                cartID: '',
                items: {},
                KlarnaOrderID: null,
                count: null,
                totPrice: null,
                last_modified: 0
            })
        })
    }, [])


    return <div><div id="my-checkout-container" style={{ width: '100%' }}></div></div>
}

export default OrderConfirmation