import { DocumentSnapshot } from "firebase-functions/v1/firestore";
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import { deleteCart, getCartImageThumbnailSnapshot, getCartSnapshot } from "../helper_functions/cart";
import { renderPDFFromID } from "../helper_functions/inspirationCreation";
const admin = require("firebase-admin");
const formidable = require("formidable-serverless");
const { v4: uuidv4 } = require("uuid");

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

export const RestSetEmailReminder = async (req: any, res: any) => {
  var form = new formidable.IncomingForm();

  form.parse(req, async (err: any, fields: any, files: any) => {
    const userEmail = fields.email;
    console.log("setReminder", userEmail);
    admin
      .firestore()
      .inspiration("mail")
      .add({
        to: userEmail,
        message: {
          subject: "You saved your project!",
          html: "You will be reminded a week from now",
        },
      });
  });

  return res.status(200).send(true);
}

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

export const RestCreatePDFFromID = async (req: any, res: any) => {
  console.log("Create PDF");
  const editorSettingsID: string = req.params.editorSettingsID;
  await renderPDFFromID(editorSettingsID, false)
  return res.status(200).send({
    status: "OK!"
  });
}