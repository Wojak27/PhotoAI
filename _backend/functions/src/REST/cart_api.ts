import { DocumentSnapshot } from "firebase-functions/v1/firestore";
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import { BackgroundRemovalStyleType, CartItemType, FirebaseStateType, FIREBASE_SIZE_MENU_TYPE } from "../constants/types";
import { deleteCart, getCartImageThumbnailSnapshot, getCartSnapshot } from "../helper_functions/cart";
import { renderPDFFromID } from "../helper_functions/inspirationCreation";
const admin = require("firebase-admin");
const formidable = require("formidable-serverless");
const { v4: uuidv4 } = require("uuid");
import axios from "axios";

export const RestAddItemToCart = async (req: any, res: any) => {
  // TODO: write this function
  const uid: string = req.params.uid;
  console.log("add_to_cart: ", uid);
  const cartRef: DocumentSnapshot = await getCartSnapshot(uid);
  if (!cartRef.exists) return res.status(500).send("Cart not found");
  let tmp = cartRef.get("items");

  var form = new formidable.IncomingForm();
  let itemId;
  // TODO: Fix overwrite of items in firestore
  form.parse(req, async (err: any, fields: any, files: any) => {
    itemId = fields.item;
    if (!itemId) return res.status(500).send(`No valid itemId: ${itemId}`);
    if (tmp[itemId]) {
      return res.status(200).send({ exists: true });
    }
    tmp[itemId] = itemId;

    const dict = {
      ...cartRef.data(),
      items: tmp,
      total: Object.keys(tmp).length,
      last_modified: Date.now(),
    };

    await cartRef.ref.set(dict);
  });
  return res.status(200).send({
    items: tmp,
  });
}

export const RestCreateCartAndAddItems = async (req: any, res: any) => {
  const db = admin.firestore();
  const uid = uuidv4();
  console.log("create cart", uid);
  const companyRef = db.collection(FIRESTORE_COLLECTION.USER_CART).doc(uid);
  var form = new formidable.IncomingForm();
  let items;
  await form.parse(req, async (err: any, fields: any, files: any) => {
    // console.log("items", JSON.parse(fields.items).sadsad);
    items = JSON.parse(fields.items);
    console.log("fields", fields);
    await companyRef.set({
      id: uid,
      items: items,
      total: Object.keys(items).length,
      userEmail: req.body.userEmail ? req.body.userEmail : null,
      last_modified: Date.now(),
    });
  });
  return res.status(200).send({
    id: uid,
    items: items,
  });
}

export const RestDeleteCart = async (req: any, res: any) => {
  const uid: string = req.params.uid;
  console.log("delete cart", uid);
  await deleteCart(uid);
  return res.status(200).send("Cart deleted");
}

export const RestDeleteItemFromCart = async (req: any, res: any) => {
  const uid: string = req.params.uid;
  console.log("delete cart item", uid);
  const cartRef: DocumentSnapshot = await getCartSnapshot(uid);
  if (!cartRef.exists) return res.status(500).send("Cart not found");
  let tmp = cartRef.get("items");
  console.log("tmp:", tmp);

  var form = new formidable.IncomingForm();
  let itemId;
  // TODO: Fix overwrite of items in firestore
  form.parse(req, async (err: any, fields: any, files: any) => {
    itemId = fields.itemId;
    if (!itemId) return res.status(500).send(`No valid itemId: ${itemId}`);
    if (!tmp[itemId]) {
      return res.status(200).send(`Item ${itemId} not found`);
    }
    console.log(Object.getOwnPropertyNames(tmp).length);
    if (Object.getOwnPropertyNames(tmp).length < 2) {
      await deleteCart(uid);
      console.log("Deleted cart");
      tmp = {};
    }
    console.log("itemId", itemId);
    delete tmp[itemId];

    const dict = {
      ...cartRef.data(),
      items: tmp,
      total: Object.keys(tmp).length,
      last_modified: Date.now(),
    };

    await cartRef.ref.set(dict);
  });
  return res.status(200).send({ items: tmp });
}

export const RestGetItemsFromCart = async (req: any, res: any) => {
  const uid: string = req.params.uid;
  console.log("get cart items", uid);
  const cartSnapshot: DocumentSnapshot = await getCartSnapshot(uid);
  if (!cartSnapshot.exists) return res.status(200).send(false);
  const items = cartSnapshot.get("items");
  const total = cartSnapshot.get("total");

  return res.status(200).send({ items: items, total: total });
}

export const RestGoToCheckout = async (req: any, res: any) => {
  console.log("checkout", req.params.uid);
  const uid: string = req.params.uid;
  const cartSnapshot: DocumentSnapshot = await getCartSnapshot(uid);
  if (!cartSnapshot.exists) return res.status(200).send(false);
  const db = admin.firestore();
  const orderID = uuidv4();
  const companyRef = db
    .collection(FIRESTORE_COLLECTION.USER_ORDERS)
    .doc(orderID);
  const items = cartSnapshot.get("items");
  const total = cartSnapshot.get("total");
  await companyRef.set({
    id: orderID,
    items: items,
    total: total,
    userEmail: req.body.userEmail ? req.body.userEmail : null,
  });
  return res.status(200).send({
    id: orderID,
    items: items,
  });
}


export const RestGetCartUserProjectThumbnail = async (req: any, res: any) => {
  const uid: string = req.params.uid;
  console.log("get cart items", uid);
  const cartSnapshot: DocumentSnapshot = await getCartImageThumbnailSnapshot(uid);
  if (!cartSnapshot.exists) return res.status(200).send(false);
  const items = cartSnapshot.get("thumbnail");

  return res.status(200).send({ thumbnail: items });
}

// export const RestUpdateProject = async (req: any, res: any) => {
//   const projectID = req.params.projectID;
//   const db = admin.firestore();
//   const form = new formidable.IncomingForm();
//   form.parse(req, async (err: any, fields: any, files: any) => {
//     updateFirebaseProject(projectID, fields, db)
//       .then((response: any) => {
//         res.status(200).send(response);
//       })
//       .catch((error: any) => res.status(500).send(error));
//   });
// }
export const RestCreateOrder = async (req: any, res: any) => {
  console.log("create order");
  // TODO: write this function so that it creates images after the order is created
  const db = admin.firestore();
  const uid = uuidv4();
  const companyRef = db.collection(FIRESTORE_COLLECTION.USER_ORDERS).doc(uid);
  var form = new formidable.IncomingForm();
  form.parse(req, async (err: any, fields: any, files: any) => {
    const items = JSON.parse(fields.items);
    await companyRef.set({
      id: uid,
      items: items,
      total: Object.keys(items).length,
      userEmail: req.body.userEmail ? req.body.userEmail : null,
      last_modified: Date.now(),
    });
  });
  return res.status(200).send({
    id: uid,
  });
}

// /projectID?loc=sv
export const RestGetKlarnaIFrame = async (req: any, result: any) => {
  // Create a klarna Iframe based on the cart provided
  // TODO: Make a "getProjectFromId" function
  // TODO: Make a function for getting a price for a project
  // TODO: Make automatic price calc on project update
  const cartID = req.params.cartID;
  const localization = req.query.loc_curr;
  const db = admin.firestore();
  db.doc(FIRESTORE_COLLECTION.USER_CART + '/' + cartID)
    .get()
    .then(async (snapshot: DocumentSnapshot) => {
      const cartState: CartItemType[] = snapshot.data() as CartItemType[];
      if (!cartState) {
        return result.status(200).send({
          error: "Cart not found"
        });
      }
      let price = 0;
      for (let i = 0; i < cartState.length; i++) {
        const cart: CartItemType = cartState[i];
        const projectID = cart.description;
        await db.doc(FIRESTORE_COLLECTION.USER_PROJECTS + '/' + projectID)
          .get()
          .then(async (snapshot: DocumentSnapshot) => {
            const firebaseState: FirebaseStateType = snapshot.data() as FirebaseStateType;
            const size: FIREBASE_SIZE_MENU_TYPE | undefined = firebaseState.dropdown
            let price = size && size.options[size.selected]?.price || 0
            // @ts-ignore
            const selectedStyle: StyleObjectType = firebaseState.style?.options[firebaseState.style.selected]
            const bgrmStyle: BackgroundRemovalStyleType = firebaseState.background?.options.deeplab!
            console.log("price: ", price)
            if (selectedStyle?.currencies) {
              price += selectedStyle.currencies[localization.currency]
              console.log("price: ", price)
            }
            if (bgrmStyle.active && bgrmStyle.currencies) {
              price += bgrmStyle.currencies![localization.currency]
              console.log("price: ", price)
            }
            console.log("Updated price: ", price)
            if (price === 0) {
              return result.status(200).send({
                error: "price was 0"
              });
            }
            return result.status(200).send({
              price: price
            });
          })
      }
      if (price === 0) {
        return result.status(200).send({
          error: "Price was 0"
        });
      }
      const data = JSON.stringify({
        "purchase_country": "SE",
        "purchase_currency": "SEK",
        "locale": "sv",
        "order_amount": 50000,
        "order_tax_amount": 4545,
        "order_lines": [
          {
            "type": "physical",
            "reference": "19-402-USA",
            "name": "Red T-Shirt",
            "quantity": 5,
            "quantity_unit": "pcs",
            "unit_price": 10000,
            "tax_rate": 1000,
            "total_amount": 50000,
            "total_discount_amount": 0,
            "total_tax_amount": 4545
          }
        ],
        "merchant_urls": {
          "terms": "https://www.example.com/terms.html",
          "checkout": "https://www.example.com/checkout.html",
          "confirmation": "https://www.example.com/confirmation.html",
          "push": "https://www.example.com/api/push"
        }
      })
      const res = await axios({
        method: "post",
        url: "https://api.playground.klarna.com/checkout/v3/orders",
        data: data,
        auth: {
          username: "PK52042_b380d3113f27",
          password: "whRNqi9PGht08Zti"
        },
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json;charset=UTF-8'
        }
      })

      return result.status(200).send({
        iframe: res.data.html_snippet
      });
    })



}


// export const RestUpdateProject = async (req: any, res: any) => {
//   const projectID = req.params.projectID;
//   const db = admin.firestore();
//   const form = new formidable.IncomingForm();
//   form.parse(req, async (err: any, fields: any, files: any) => {
//     updateFirebaseProject(projectID, fields, db)
//       .then((response: any) => {
//         res.status(200).send(response);
//       })
//       .catch((error: any) => res.status(500).send(error));
//   });
// }

export const RestCreatePDFFromID = async (req: any, res: any) => {
  console.log("Create PDF");
  const editorSettingsID: string = req.params.editorSettingsID;
  await renderPDFFromID(editorSettingsID, false)
  return res.status(200).send({
    status: "OK!"
  });
}
