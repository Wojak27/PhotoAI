import {
  MaxWidth1200px,
  MaxWidth700px,
} from 'components/editor_page/editor_component/editor_menu_components/editor_menu_generator'
import React, { ReactNode, useState } from 'react'
import styles from '@styles/ArtsifaiDesign.module.scss'
import { VscTools } from 'react-icons/vsc'

// @ts-ignore
import Faq from 'react-faq-component'
import { Cascader, Form, Input, InputNumber, Select } from 'antd'
import TextArea from 'antd/lib/input/TextArea'
import { FormattedMessage } from 'react-intl'
import de from '@lang/de.json';

const data = {
  title: 'FAQ',
  rows: [
    {
      title: <FormattedMessage
        defaultMessage='What makes Artsifai’s posters special?'
        description='What makes Artsifai’s posters special?' />,
      content:
        <FormattedMessage
          defaultMessage='Arstifai makes it easy and fun to create truly personal posters from your photos and gives you the variety of style choices you typically only get in larger poster stores where the art cannot be personalized.'
          description='Arstifai makes it easy and fun to create truly personal posters from your photos and gives you the variety of style choices you typically only get in larger poster stores where the art cannot be personalized.' />,

    },
    {
      title: <FormattedMessage
        defaultMessage='What kind of paper is the poster printed on?'
        description='What kind of paper is the poster printed on?' />,
      content: <FormattedMessage
        defaultMessage='All our posters are printed on matte premium paper (200 g/m2) to ensure that they will last for a long time. Our paper is sourced sustainably and FSC-certified.'
        description={`All our posters are printed on matte premium paper (200 g/m2) to ensure that they will last for a long time. Our paper is sourced sustainably and FSC-certified.`} />,
    },
    {
      title: <FormattedMessage
        defaultMessage='Can I use photos taken with my phone?'
        description='Can I use photos taken with my phone?' />,
      content: <FormattedMessage
        defaultMessage='Yes, absolutely! We always upscale your images to optimize them also for large prints. For best results, we recommend using a photo where the main person or object you want on the poster is in focus and not blurred or extremely under/overexposed.'
        description='Yes, absolutely! We always upscale your images to optimize them also for large prints. For best results, we recommend using a photo where the main person or object you want on the poster is in focus and not blurred or extremely under/overexposed.' />,
    },
    {
      title: <FormattedMessage
        defaultMessage='Which countries does Artsifai deliver to?'
        description={`Which countries does Artsifai deliver to?`} />,
      content: <FormattedMessage
        defaultMessage='We currently only deliver to addresses within Sweden but plan to add more countries soon.'
        description={`We currently only deliver to addresses within Sweden but plan to add more countries soon.`} />,
    },
    {
      title: <FormattedMessage
        defaultMessage='How are orders packaged?'
        description={`How are orders packaged?`} />,
      content: <FormattedMessage
        defaultMessage='We always strive to ensure your art is well protected during shipping. Our posters are therefore packaged in a sturdy cardboard tube or a robust cardboard flatpack, depending on the production location and local regulations.'
        description={`We always strive to ensure your art is well protected during shipping. Our posters are therefore packaged in a sturdy cardboard tube or a robust cardboard flatpack, depending on the production location and local regulations.`} />,
    },
    {
      title: <FormattedMessage
        defaultMessage='Do you offer gift cards?'
        description={`Do you offer gift cards?`} />,
      content: <FormattedMessage
        defaultMessage='We do not currently offer gift cards but plan to do so very soon!'
        description={`We do not currently offer gift cards but plan to do so very soon!`} />,
    },
    {
      title: <FormattedMessage
        defaultMessage='My poster is a gift. Is it possible not to include the invoice in the packaging?'
        description={`My poster is a gift. Is it possible not to include the invoice in the packaging?`} />,
      content:
        <FormattedMessage
          defaultMessage='No problem! We always send invoices via Klarna to the email that was provided with the order and never include an invoice in the package. To make the surprise even better, we recommend providing your email address, so that all payment and tracking information comes to you.'
          description={`No problem! We always send invoices via Klarna to the email that was provided with the order and never include an invoice in the package. To make the surprise even better, we recommend providing your email address, so that all payment and tracking information comes to you.`} />,
    },
    {
      title: <FormattedMessage
        defaultMessage='Can I cancel my order or make changes after placing my order?'
        description={`Can I cancel my order or make changes after placing my order?`} />,
      content: <FormattedMessage
        defaultMessage="Once you have placed your order, we will hand it over to one of our printing partners close to you. At this point, it is unfortunately no longer possible to make changes or cancel your order."
        description={`Once you have placed your order, we will hand it over to one of our printing partners close to you. At this point, it is unfortunately no longer possible to make changes or cancel your order.`} />,
    },
    {
      title: <FormattedMessage
        defaultMessage='Can I return my poster?'
        description={`Can I return my poster?`} />,
      content:
        <FormattedMessage
          defaultMessage='Unfortunately, since our posters are custom-printed based on your personal image, we do not accept returns as we cannot resell the item.'
          description={`Unfortunately, since our posters are custom-printed based on your personal image, we do not accept returns as we cannot resell the item.`} />,
    },
    {
      title: <FormattedMessage
        defaultMessage='What do I do if my poster arrives damaged or faulty?'
        description={`What do I do if my poster arrives damaged or faulty?`} />,
      content: <FormattedMessage
        defaultMessage="Please contact us within two weeks of delivery through our contact form below and we’ll help you. Make sure to attach a picture of the damage or fault in your poster."
        description={`Please contact us within two weeks of delivery through our contact form below and we’ll help you. Make sure to attach a picture of the damage or fault in your poster.`} />,
    },
    {
      title: <FormattedMessage
        defaultMessage='I have a problem with or questions about my payment.'
        description={`I have a problem with or questions about my payment.`} />,
      content:
        <FormattedMessage
          defaultMessage='For all questions related to your payment, please contact our payment provider Klarna directly.'
          description={`For all questions related to your payment, please contact our payment provider Klarna directly.`} />,
    },
    {
      title: <FormattedMessage
        defaultMessage='I’m having troubles with a feature on the website. What can I do?'
        description={`I’m having troubles with a feature on the website. What can I do?`} />,
      content:
        <FormattedMessage
          defaultMessage='We always appreciate feedback on how we can make our service better and deliver the best experience to our customers. Please send us a message with a description of the issue through our contact form and we’ll look into it as soon as we can. Thank you!'
          description={`We always appreciate feedback on how we can make our service better and deliver the best experience to our customers. Please send us a message with a description of the issue through our contact form and we’ll look into it as soon as we can. Thank you!`} />,
    }
  ]

}

const style = {
  // bgColor: 'white',
  titleTextColor: 'black',
  rowTitleColor: 'black ',
  rowContentColor: 'black',
  rowContentPaddingTop: '10px',
  rowContentPaddingBottom: '10px',
  // arrowColor: "red",
}

const config = {
  animate: true,
  // arrowIcon: "V",
  // tabFocus: true
}

export type SupportTypeType =
  | 'suggestion'
  | 'order'
  | 'delivery'
  | 'print_quality'
export const SupportTypesList: {
  value: SupportTypeType
  text: ReactNode
}[] = [
    {
      value: 'suggestion',
      text: <FormattedMessage
        defaultMessage='Suggestion'
        description={`Suggestion`} />,
    },
    {
      value: 'delivery',
      text: <FormattedMessage
        defaultMessage='Delivery'
        description={`Delivery`} />,
    },
    {
      value: 'print_quality',
      text: <FormattedMessage
        defaultMessage='Print quality'
        description={`Print quality`} />,
    },
    {
      value: 'order',
      text: <FormattedMessage
        defaultMessage='My order'
        description={`My order`} />,
    },
  ]

export type EmailContentType = {
  userEmail: string
  emailText: string
  userFirstName: string
  emailHeader: string
  typeOfSupport: SupportTypeType
  orderNumber?: string
}

export type SupportListType = {
  text: string
  supportType: SupportTypeType
}

const supportLinkList: SupportListType[] = [
  {
    text: 'I have a suggestion I want to give you!',
    supportType: 'suggestion',
  },
  {
    text: 'I have a problem with my order',
    supportType: 'order',
  },
  {
    text: 'I have a problem with the picture quality',
    supportType: 'print_quality',
  },
  {
    text: 'I have a problem with the delivery',
    supportType: 'delivery',
  },
]

export default function Support() {
  const [form] = Form.useForm<EmailContentType>()
  const [sendClicked, setSendClickec] = useState<boolean>()
  const [supportIssue, setSupportIssue] = useState<SupportTypeType | null>()
  const openSupportEmail = (id: SupportTypeType) => {
    setSupportIssue(id)
  }
  const handleSubmitEmail = (values: EmailContentType) => {
  }

  const onFormFinished = (values: EmailContentType) => {
    handleSubmitEmail(values)
    setSendClickec(true)
  }
  return (
    <div>
      <MaxWidth700px>
        <div className="supportHeader">
          <div className="flex-column"></div>
          <VscTools color="black" size={200} />
          <h1>
            <FormattedMessage
              defaultMessage='Support'
              description={`Support`} />
          </h1>
        </div>

        <span>
          <FormattedMessage
            defaultMessage='We are here to help you with any questions you might have. Please read through our FAQ below to see if your question is already answered. If not, please contact us through the form below and we’ll get back to you as soon as we can.'
            description={`We are here to help you with any questions you might have. Please read through our FAQ below to see if your question is already answered. If not, please contact us through the form below and we’ll get back to you as soon as we can.`} />
        </span>
        <Spacer height="100px" />
        <Faq data={data} styles={style} config={config} />

        <Spacer height="100px" />
        <h3>
          <FormattedMessage
            defaultMessage="Didn't find what you were looking for?"
            description={`Didn't find what you were looking for?`} />

        </h3>
        {/* <ul>
          {supportLinkList.map(
            (link: { text: string; supportType: SupportTypeType }) => {
              return (
                <li className="link">
                  <a onClick={() => openSupportEmail(link.supportType)}>
                    {link.text}
                  </a>
                </li>
              )
            }
          )}
        </ul> */}
        <Spacer height="100px" />
      </MaxWidth700px>
      <div className={`support-email ${supportIssue ? 'active' : ''}`}>
        <MaxWidth700px>
          <Spacer height="50px" />
          <h3>
            <FormattedMessage
              defaultMessage='Contact us'
              description={`Contact us`} /></h3>
          <span>
            <FormattedMessage
              defaultMessage='We are happy to answer any questions you might have regarding you order. All kind of suggestions or tips related to the service are highly apprietiated'
              description={`We are happy to answer any questions you might have regarding you order. All kind of suggestions or tips related to the service are highly apprietiated`} />
          </span>
          <Spacer height="25px" />
          <Form
            form={form}
            layout="vertical"
            autoComplete="off"
            onFinish={onFormFinished}
          >
            <Form.Item name="typeOfSupport" label="Type of errand">
              <Select value={supportIssue} onChange={setSupportIssue}>
                {SupportTypesList.map((item) => {
                  return (
                    <Select.Option value={item.value}>
                      {item.text}
                    </Select.Option>
                  )
                })}
                <Select.Option value="suggestion">
                  <FormattedMessage
                    defaultMessage='Suggestion'
                    description={`Suggestion`} />
                </Select.Option>
              </Select>
            </Form.Item>
            {supportIssue !== 'suggestion' && (
              <Form.Item name="orderNumber" label={
                <FormattedMessage
                  defaultMessage='Order number'
                  description={`Order number`} />
              }>
                <Input />
              </Form.Item>
            )}
            <Form.Item name="userEmail" label={<FormattedMessage
              defaultMessage='Your email'
              description={`Your email`} />
            }>
              <Input type="email" status="warning" />
            </Form.Item>
            <Form.Item name="userFirstName" label={
              <FormattedMessage
                defaultMessage='Your name'
                description={`Your name`} />
            }>
              <Input />
            </Form.Item>
            <Form.Item name="emailHeader" label={
              <FormattedMessage
                defaultMessage='Subject'
                description={`Subject`} />
            }>
              <Input />
            </Form.Item>
            <Form.Item name="emailText" label={
              <FormattedMessage
                defaultMessage='Message'
                description={`Message`} />
            }>
              <TextArea
                placeholder="What's on your mind..."
                style={{
                  height: '100px',
                }}
              ></TextArea>
            </Form.Item>
            <Form.Item>
              <div className="support-button-container">
                <button
                  type="submit"
                  className={`${styles.submitButton} button`}
                >
                  {sendClicked ? <FormattedMessage
                    defaultMessage='Email sent'
                    description={`Email sent`} />
                    :
                    <FormattedMessage
                      defaultMessage='Send'
                      description={`Send`} />
                  }
                </button>
              </div>
            </Form.Item>
          </Form>
        </MaxWidth700px>
      </div>
    </div>
  )
}

export function Spacer({
  height,
  width,
}: {
  height?: string
  width?: string
  children?: never
}) {
  return (
    <div
      style={{
        width: width ? width : '100%',
        height: height ? height : '100%',
      }}
    ></div>
  )
}
