import React from "react"
import ContentLoader from "react-content-loader"

const MyLoader = (props: any) => (
    <ContentLoader
        speed={1}
        width={300}
        height={400}
        viewBox="0 0 300 400"
        backgroundColor="#ededed"
        foregroundColor="#8683a0"
        {...props}
    >
        <rect x="9" y="29" rx="2" ry="2" width="400" height="400" />
    </ContentLoader>
)

export default MyLoader