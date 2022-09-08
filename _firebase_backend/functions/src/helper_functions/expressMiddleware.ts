import { ADMIN_BASE_PATH } from "../constants/routes_backend";
import { testBearer, testBearerAdmin } from "../constants/testing";

const admin = require('firebase-admin');

export const validateFirebaseIdToken = async (req: any, res: any, next: any) => {

  console.log("Token validation");
  const path: string = req.path;
  const isAdmin = path.includes(ADMIN_BASE_PATH);

  if (!isAdmin) {
    next();
    return
  }

  if ((!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) &&
    !(req.cookies && req.cookies.__session)) {
    console.error(
      'No Firebase ID token was passed as a Bearer token in the Authorization header.',
      'Make sure you authorize your request by providing the following HTTP header:',
      'Authorization: Bearer <Firebase ID Token>',
      'or by passing a "__session" cookie.'
    );
    res.sendStatus(403);
  }

  let idToken;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    console.log('Found "Authorization" header');
    // Read the ID Token from the Authorization header.
    idToken = req.headers.authorization.split('Bearer ')[1];


  } else if (req.cookies) {
    console.log('Found "__session" cookie');
    // Read the ID Token from cookie.
    idToken = req.cookies.__session;
  } else {
    // No cookie
    res.sendStatus(403);
  }
  console.log("idToken", idToken)
  // for testing
  if ((isAdmin && idToken.includes(testBearerAdmin)) || (idToken.includes(testBearer))) {
    console.log("Next!")
    next();
    return
  }


  try {
    const decodedIdToken = await admin.auth().verifyIdToken(idToken);
    console.log('ID Token correctly decoded', decodedIdToken);
    req.user = decodedIdToken;
    console.log("Req.user: ", req.user);
    if (isAdmin && req.user.email.split("@")[1] !== "artsifai.com") {
      console.log("User is not from artsifai.com");

      res.sendStatus(403);

    } else if (!isAdmin && req.user.email === undefined) {
      admin.auth().deleteUser(req.user.user_id)
        .then(function () {
          console.log("Successfully deleted user");
        })
        .catch(function (error: any) {
          console.log("Error deleting user:", error);
        });
    }
    console.log("Successfully verified user");
    next();
    return
  } catch (error) {
    console.error('Error while verifying Firebase ID token:', error);
    res.sendStatus(403);
  }
};
