import React, { useEffect, useState } from "react";
import { MenuUnfoldOutlined, CaretRightOutlined } from "@ant-design/icons";
import {
  Drawer,
  Button,
  Space,
  Radio,
  Slider,
  Form,
  Checkbox,
  Col,
  Row,
  InputNumber,
} from "antd";
import { DrawerProps } from "antd/es/drawer";
import { RadioChangeEvent } from "antd/es/radio";

const Header: React.FC<{ showButtons: boolean }> = ({ showButtons }) => {
  const [visible, setVisible] = useState(false);
  const [initImgType, setInitImgType] = useState<string>("content");
  const [contentW, setContentW] = useState<number>(5);
  const [styleW, setStyleW] = useState<number>(5000);
  const [imageSize, setImageSize] = useState<number>(500);
  const [form] = Form.useForm();
  const [settingsVisible, setSettingsVisible] = useState(false);
  const showDrawer = () => {
    setVisible(true);
  };
  const onClose = () => {
    setVisible(false);
  };
  const onRunInference = () => {
    console.log("run inference");
    setVisible(false);
  };

  useEffect(() => {
    if (showButtons) {
      setSettingsVisible(true);
      showDrawer();
    }else{
        setSettingsVisible(false);
    }
  }, [showButtons]);

  return (
    <div className="header">
      {settingsVisible && (
        <Button onClick={showDrawer} type="primary">
          <MenuUnfoldOutlined />
          Settings
        </Button>
      )}
      <Drawer
        title="Settings"
        placement={"left"}
        width={500}
        onClose={onClose}
        visible={visible}
        extra={
          <Space>
            <Button type="primary" onClick={onRunInference}>
              Run generator <CaretRightOutlined />
            </Button>
          </Space>
        }
      >
        <Form
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 14 }}
          layout="vertical"
          size={"large"}
          form={form}
        >
          <Form.Item label="Form Layout" name="layout">
            <Radio.Group value={initImgType}>
              <Radio.Button value="content">Content</Radio.Button>
              <Radio.Button value="random">Random</Radio.Button>
              <Radio.Button value="style">Style</Radio.Button>
            </Radio.Group>
          </Form.Item>
          <Form.Item>
            <Checkbox>Use original colors</Checkbox>
          </Form.Item>
          <Form.Item
            label="Content weight"
            tooltip="How much of the user image will be used to generate the style image"
          >
            <Row>
              <Col span={12}>
                <Slider defaultValue={5} max={20} min={0} />
              </Col>
              <Col span={4}>
                <InputNumber
                  min={0}
                  max={20}
                  style={{ margin: "0 16px" }}
                  value={contentW}
                  onChange={(e: any) => setContentW(e)}
                />
              </Col>
            </Row>
          </Form.Item>
          <Form.Item
            label="Style weight"
            tooltip="How much of a style image will be used to generate the user image"
          >
            <Row>
              <Col span={12}>
                <Slider defaultValue={5000} max={10000} min={0} />
              </Col>
              <Col span={4}>
                <InputNumber
                  min={0}
                  max={10000}
                  style={{ margin: "0 16px" }}
                  value={styleW}
                  onChange={(e: any) => setStyleW(e)}
                />
              </Col>
            </Row>
          </Form.Item>
          <Form.Item label="Max image size">
            <Row>
              <Col span={12}>
                <Slider defaultValue={300} max={2000} min={100} />
              </Col>
              <Col span={4}>
                <InputNumber
                  min={100}
                  max={2000}
                  style={{ margin: "0 16px" }}
                  value={imageSize}
                  formatter={value => `${value}px`}
                  onChange={(e: any) => setImageSize(e)}
                />
              </Col>
            </Row>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
};
export default Header;
