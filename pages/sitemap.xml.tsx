import { getInspirationPaths } from "./edit/[id]";

const url = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID === 'artsifai-dev' ? 'http://localhost:3000' : process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID === 'artsifai-demo' ? 'https://demo.artsifai.com' : 'https://artsifai.com'

const EXTERNAL_DATA_URL = `${url}/edit/projectID=`;

function generateSiteMap(posts:any) {
  return `<?xml version="1.0" encoding="UTF-8"?>
   <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
     <url>
       <loc>${url}/gallery</loc>
     </url>
     <url>
       <loc>${url}/about</loc>
     </url>
     ${posts
       .map(({params}:{params:{id:string}}) => {
        if(params.id === 'bg') return ''
         return `
       <url>
           <loc>${`${EXTERNAL_DATA_URL}${params.id}`}</loc>
       </url>
     `;
       })
       .join('')}
   </urlset>
 `;
}


function SiteMap() {
  // getServerSideProps will do the heavy lifting
}
export async function getServerSideProps({ res }:any) {
  // We make an API call to gather the URLs for our site
  const pathsInspirations = await getInspirationPaths()

  // We generate the XML sitemap with the posts data
  const sitemap = generateSiteMap(pathsInspirations);

  res.setHeader('Content-Type', 'text/xml');
  // we send the XML to the browser
  res.write(sitemap);
  res.end();

  return {
    props: {},
  };
}

export default SiteMap;