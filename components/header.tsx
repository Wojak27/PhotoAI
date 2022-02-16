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

const Header: React.FC<{
  showButtons: boolean;
  onFeaturesChange: Function;
}> = ({ showButtons, onFeaturesChange }) => {
  const [visible, setVisible] = useState(false);
  const [initImgType, setInitImgType] = useState<string>("content");
  const [contentW, setContentW] = useState<number>(5);
  const [styleW, setStyleW] = useState<number>(5000);
  const [imageSize, setImageSize] = useState<number>(500);
  const [form] = Form.useForm();
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [iterationNumber, setIterationNum] = useState(10);
  const showDrawer = () => {
    setVisible(true);
  };
  const onClose = () => {
    setVisible(false);
  };
  const onRunInference = (values: any) => {
    console.log("run inference");
    console.log("Form: ", form.getFieldsValue());
    onFeaturesChange(form.getFieldsValue());
    setVisible(false);
  };

  const onImagesizeChange = (value: number) => {
    form.setFieldsValue({ "max_size": value });
    setImageSize(value);
  };

  const onContentWeightChange = (value: number) => {
    form.setFieldsValue({ "content_weight": value });
    setContentW(value);
  };

  const onStyleWeightChange = (value: number) => {
    form.setFieldsValue({ "style_weight": value });
    setStyleW(value);
  };

  const onIterationNumChange = (value: number) => {
    form.setFieldsValue({ "max_iterations": value });
    setIterationNum(value);
  };


  useEffect(() => {
    if (showButtons) {
      setSettingsVisible(true);
      showDrawer();
    } else {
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
      >
        <Form
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 14 }}
          initialValues={{"init_img_type": initImgType, "content_weight": contentW, "style_weight": styleW, "max_size": imageSize, "original_colors": true, "max_iterations": iterationNumber}}
          layout="vertical"
          size={"large"}
          onFinish={onRunInference}
          form={form}
        >
          <Form.Item label="Form Layout" name="init_img_type">
            <Radio.Group value={initImgType}>
              <Radio.Button value="content">Content</Radio.Button>
              <Radio.Button value="random">Random</Radio.Button>
              <Radio.Button value="style">Style</Radio.Button>
            </Radio.Group>
          </Form.Item>
          <Form.Item name="original_colors"  valuePropName="checked">
            <Checkbox>Use original colors</Checkbox>
          </Form.Item>
          <Form.Item
            label="Content weight"
            tooltip="How much of the user image will be used to generate the style image"
            name="content_weight"
          >
            <Row>
              <Col span={12}>
                <Slider defaultValue={5} max={20} min={0} value={contentW} onChange={(e: any) => onContentWeightChange(e)}/>
              </Col>
              <Col span={4}>
                <InputNumber
                  min={0}
                  max={20}
                  style={{ margin: "0 16px" }}
                  value={contentW}
                  onChange={(e: any) => onContentWeightChange(e)}
                />
              </Col>
            </Row>
          </Form.Item>
          <Form.Item
            label="Style weight"
            tooltip="How much of a style image will be used to generate the user image"
            name="style_weight"
          >
            <Row>
              <Col span={12}>
                <Slider defaultValue={5000} max={10000} min={0} value={styleW} onChange={(e: any) => onStyleWeightChange(e)}/>
              </Col>
              <Col span={4}>
                <InputNumber
                  min={0}
                  max={10000}
                  style={{ margin: "0 16px" }}
                  value={styleW}
                  onChange={(e: any) => onStyleWeightChange(e)}
                />
              </Col>
            </Row>
          </Form.Item>
          <Form.Item label="Max image size" name="max_size">
            <Row>
              <Col span={12}>
                <Slider defaultValue={300} max={2000} min={100} value={imageSize} onChange={(e: any) => onImagesizeChange(e)}/>
              </Col>
              <Col span={4}>
                <InputNumber
                  min={100}
                  max={2000}
                  style={{ margin: "0 16px" }}
                  value={imageSize}
                  formatter={(value) => `${value}px`}
                  onChange={(e: any) => onImagesizeChange(e)}
                />
              </Col>
            </Row>
          </Form.Item>
          <Form.Item label="Iterations" name="max_iterations">
            <Row>
              <Col span={12}>
                <Slider defaultValue={300} max={5000} min={1} value={iterationNumber} onChange={(e: any) => onIterationNumChange(e)}/>
              </Col>
              <Col span={4}>
                <InputNumber
                  min={1}
                  max={5000}
                  style={{ margin: "0 16px" }}
                  value={iterationNumber}
                  formatter={(value) => `${value}`}
                  onChange={(e: any) => onIterationNumChange(e)}
                />
              </Col>
            </Row>
          </Form.Item>
          <Form.Item wrapperCol={{ offset: 0}}>
            <Button type="primary" htmlType="submit">
              Save settings <CaretRightOutlined />
            </Button>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
};
export default Header;
