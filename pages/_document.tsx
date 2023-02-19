import Document, { Html, Head, Main, NextScript } from "next/document";

class MyDocument extends Document {
  render() {

    return (
      <Html>
        <Head>
          <link
            href="https://fonts.googleapis.com/css2?family=Dancing+Script&display=optional"
            rel="stylesheet"
          />
          <link rel="alternate" hrefLang="en"
            href="https://artsifai.com" />
          <link rel="alternate" hrefLang="sv"
            href="https://artsifai.se" />
          <link
            href="https://fonts.googleapis.com/css2?family=Satisfy&display=optional"
            rel="stylesheet"
          />
          <script
            async
            data-environment="production"
            src="https://osm.klarnaservices.com/lib.js"
            data-client-id="8cea99bf-c263-5dac-9408-ecbf5d6e0ca7"
          ></script>
          <script>
            window.Klarna.OnsiteMessaging.refresh();
          </script>
          <link
            href="https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=optional"
            rel="stylesheet"
          />
          <meta name="google-signin-client_id" content={process.env.GOOGLE_ID} />
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument;
