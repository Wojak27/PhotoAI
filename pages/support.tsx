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

export type EmailContentType = {
  userEmail: string
  emailText: string
  emailHeader: string
  typeOfSupport: SupportTypeType
  orderNumber?: string
}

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
          <li className="link">
            <a onClick={() => openSupportEmail('suggestion')}>
              I would want to send a suggestion
            </a>
          </li>
          <li className="link">
            <a onClick={() => openSupportEmail('delivery')}>
              I have a delivery issue
            </a>
          </li>
          <li className="link">
            <a onClick={() => openSupportEmail('order')}>
              I have a problem related to my order
            </a>
          </li>
          <li className="link">
            <a onClick={() => openSupportEmail('print_quality')}>
              I have a problem with the print quality
            </a>
          </li>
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
            <Form.Item name="issue" label="Type of errand">
              <Select value={supportIssue} onChange={(e) => setSupportIssue(e)}>
                <Select.Option value="suggestion">Suggestion</Select.Option>
                <Select.Option value="order">Order</Select.Option>
                <Select.Option value="delivery">Delivery</Select.Option>
                <Select.Option value="print_quality">
                  Print Quality
                </Select.Option>
              </Select>
            </Form.Item>
            {supportIssue !== 'suggestion' && (
              <Form.Item name="name" label="Order number">
                <Input />
              </Form.Item>
            )}
            <Form.Item name="name" label="Title">
              <Input />
            </Form.Item>
            <Form.Item name="message" label="Message">
              <TextArea
                placeholder="What's on your mind..."
                style={{
                  height: '100px',
                }}
              ></TextArea>
            </Form.Item>
            <Form.Item wrapperCol={{ offset: 10, span: 20 }}>
              <button type="submit" className={`${styles.submitButton}`}>
                {sendClicked ? 'Email Sent' : 'Send Email'}
              </button>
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
