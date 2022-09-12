import {
  MaxWidth1000px,
  MaxWidth700px,
} from '@components/editor_page/editor_component/editor_menu_components/editor_menu_generator'
import React, { useState } from 'react'
import styles from '@styles/ArtsifaiDesign.module.scss'
import { VscTools } from 'react-icons/vsc'

// @ts-ignore
import Faq from 'react-faq-component'
import { Cascader, Form, Input, InputNumber, Select } from 'antd'
import TextArea from 'antd/lib/input/TextArea'

const data = {
  title: 'FAQ',
  rows: [
    {
      title: 'Lorem ipsum dolor sit amet,',
      content: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. In sed tempor sem. Aenean vel turpis feugiat,
              ultricies metus at, consequat velit. Curabitur est nibh, varius in tellus nec, mattis pulvinar metus.
              In maximus cursus lorem, nec laoreet velit eleifend vel. Ut aliquet mauris tortor, sed egestas libero interdum vitae.
              Fusce sed commodo purus, at tempus turpis.`,
    },
    {
      title: 'Nunc maximus, magna at ultricies elementum',
      content:
        'Nunc maximus, magna at ultricies elementum, risus turpis vulputate quam, vitae convallis ex tortor sed dolor.',
    },
    {
      title: 'Curabitur laoreet, mauris vel blandit fringilla',
      content: `Curabitur laoreet, mauris vel blandit fringilla, leo elit rhoncus nunc, ac sagittis leo elit vel lorem.
            Fusce tempor lacus ut libero posuere viverra. Nunc velit dolor, tincidunt at varius vel, laoreet vel quam.
            Sed dolor urna, lobortis in arcu auctor, tincidunt mattis ante. Vivamus venenatis ultricies nibh in volutpat.
            Cras eu metus quis leo vestibulum feugiat nec sagittis lacus.Mauris vulputate arcu sed massa euismod dignissim. `,
    },
    {
      title: 'What is the package version',
      content: <p>current version is 1.2.1</p>,
    },
    {
      title: 'Lorem ipsum dolor sit amet,',
      content: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. In sed tempor sem. Aenean vel turpis feugiat,
              ultricies metus at, consequat velit. Curabitur est nibh, varius in tellus nec, mattis pulvinar metus.
              In maximus cursus lorem, nec laoreet velit eleifend vel. Ut aliquet mauris tortor, sed egestas libero interdum vitae.
              Fusce sed commodo purus, at tempus turpis.`,
    },
    {
      title: 'Nunc maximus, magna at ultricies elementum',
      content:
        'Nunc maximus, magna at ultricies elementum, risus turpis vulputate quam, vitae convallis ex tortor sed dolor.',
    },
    {
      title: 'Curabitur laoreet, mauris vel blandit fringilla',
      content: `Curabitur laoreet, mauris vel blandit fringilla, leo elit rhoncus nunc, ac sagittis leo elit vel lorem.
            Fusce tempor lacus ut libero posuere viverra. Nunc velit dolor, tincidunt at varius vel, laoreet vel quam.
            Sed dolor urna, lobortis in arcu auctor, tincidunt mattis ante. Vivamus venenatis ultricies nibh in volutpat.
            Cras eu metus quis leo vestibulum feugiat nec sagittis lacus.Mauris vulputate arcu sed massa euismod dignissim. `,
    },
    {
      title: 'What is the package version',
      content: <p>current version is 1.2.1</p>,
    },
    {
      title: 'Lorem ipsum dolor sit amet,',
      content: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. In sed tempor sem. Aenean vel turpis feugiat,
              ultricies metus at, consequat velit. Curabitur est nibh, varius in tellus nec, mattis pulvinar metus.
              In maximus cursus lorem, nec laoreet velit eleifend vel. Ut aliquet mauris tortor, sed egestas libero interdum vitae.
              Fusce sed commodo purus, at tempus turpis.`,
    },
    {
      title: 'Nunc maximus, magna at ultricies elementum',
      content:
        'Nunc maximus, magna at ultricies elementum, risus turpis vulputate quam, vitae convallis ex tortor sed dolor.',
    },
    {
      title: 'Curabitur laoreet, mauris vel blandit fringilla',
      content: `Curabitur laoreet, mauris vel blandit fringilla, leo elit rhoncus nunc, ac sagittis leo elit vel lorem.
            Fusce tempor lacus ut libero posuere viverra. Nunc velit dolor, tincidunt at varius vel, laoreet vel quam.
            Sed dolor urna, lobortis in arcu auctor, tincidunt mattis ante. Vivamus venenatis ultricies nibh in volutpat.
            Cras eu metus quis leo vestibulum feugiat nec sagittis lacus.Mauris vulputate arcu sed massa euismod dignissim. `,
    },
    {
      title: 'What is the package version',
      content: <p>current version is 1.2.1</p>,
    },
  ],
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
  text: string
}[] = [
  {
    value: 'suggestion',
    text: 'Sugestion',
  },
  {
    value: 'delivery',
    text: 'Delivery',
  },
  {
    value: 'print_quality',
    text: 'Print Quality',
  },
  {
    value: 'order',
    text: 'Order',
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
    console.log('Success:', values)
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
          <h1>F&Q and contact</h1>
        </div>

        <span>
          Lorem ipsum dolor sit amet consectetur adipisicing elit.
          Exercitationem alias voluptates, dolores nam enim obcaecati
          voluptatibus aut corporis. Nisi beatae totam nulla distinctio iure
          quaerat eum ratione quam sequi quia? Lorem ipsum dolor sit amet
          consectetur adipisicing elit. Exercitationem alias voluptates, dolores
          nam enim obcaecati voluptatibus aut corporis. Nisi beatae totam nulla
          distinctio iure quaerat eum ratione quam sequi quia?
        </span>
        <Spacer height="100px" />
        <Faq data={data} styles={style} config={config} />

        <Spacer height="100px" />
        <h3>Didn't find what you were looking for?</h3>
        <ul>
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
        </ul>
        <Spacer height="100px" />
      </MaxWidth700px>
      <div className={`support-email ${supportIssue ? 'active' : ''}`}>
        <MaxWidth700px>
          <Spacer height="50px" />
          <h3>Contact us</h3>
          <span>
            We are happy to answer any questions you might have regarding you
            order. All kind of suggestions or tips related to the service are
            highly apprietiated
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
                <Select.Option value="suggestion">Suggestion</Select.Option>
              </Select>
            </Form.Item>
            {supportIssue !== 'suggestion' && (
              <Form.Item name="orderNumber" label="Order number">
                <Input />
              </Form.Item>
            )}
            <Form.Item name="userEmail" label="Your Email">
              <Input type="email" status="warning" />
            </Form.Item>
            <Form.Item name="userFirstName" label="Your Name">
              <Input />
            </Form.Item>
            <Form.Item name="emailHeader" label="Email Title">
              <Input />
            </Form.Item>
            <Form.Item name="emailText" label="Message">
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
                  {sendClicked ? 'Email Sent' : 'Send Email'}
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
