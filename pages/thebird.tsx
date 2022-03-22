import React, { useState, useRef, useEffect, useCallback } from "react";
import { NextPage } from "next";
import Form from "react-bootstrap/Form";
import { Slider } from "antd";
import cssText from "../styles/TheBird.module.scss";
import { PopoverPicker } from "../components/PopoverPicker";
import ReactToPrint from "react-to-print";
import { useWindowSize, Size } from "../hooks/useWindowSize";

const TheBird: NextPage = () => {
  const defaultFontSize = 1;
  const [fontSize, setFontScale] = useState(defaultFontSize);
  const defaultHeight = 50;
  const [width, setWidth] = useState(defaultHeight);
  const [color, setColor] = useState("#aabbcc");
  const [textColor, setTextColor] = useState("#000000");
  const componentRef = useRef<HTMLDivElement>(null);
  const defaultSentence = ` The bird is the word `;
  const defaultLength = defaultSentence.length;
  const repeatTimes = 10000;
  const [text, setText] = useState(defaultSentence);
  const defaultRatio = 1.4142;
  const [ratio, setRatio] = useState(defaultRatio);
  const size: Size = useWindowSize();
  const [screenRatio, setScreenRatio] = useState(1);
  const canvasSize = 80;

  useEffect(() => {
    if (size !== undefined) {
      // @ts-ignore
      setScreenRatio(size ? size.width / size.height : 1);
    }
  }, [size]);

  return (
    <div>
      <h1>The Bird</h1>
      <Form.Label>Text size</Form.Label>
      <Slider
        defaultValue={fontSize}
        onChange={setFontScale}
        min={0.1}
        max={4}
        step={0.01}
      />
      <Form.Label>height</Form.Label>
      <Slider
        defaultValue={width}
        onChange={setWidth}
        min={20}
        max={90}
        step={1}
      />
      <ReactToPrint
        content={() => componentRef.current}
        trigger={() => (
          <button className="btn btn-primary">Print to PDF!</button>
        )}
      />
      <PopoverPicker color={color} onChange={setColor}  onClose={()=>{}}/>
      <PopoverPicker color={textColor} onChange={setTextColor} onClose={()=>{}}/>
      <Form.Group className="mb-3" controlId="exampleForm.ControlInput1">
        <Form.Label>Repeating text</Form.Label>
        <Form.Control
          type="email"
          placeholder="Type the repeating text"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </Form.Group>
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "grid",
          placeItems: "center",
          margin: "1vw",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            position: "relative",
            display: "grid",
            placeItems: "center",
          }}
          ref={componentRef}
        >
          <div
            className={cssText.container}
            style={{
              width: `${canvasSize}vw`,
              aspectRatio: `${1 / defaultRatio}`,
            }}
          >
            {/* <div className={css.shaped}></div> */}
            <div className={cssText.contentContainer}>
              <div
                className={cssText.content}
                style={{
                  fontSize: `${
                    (((fontSize * width) / 50) * canvasSize) / 100
                  }vw`,
                  width: `${(width * canvasSize) / 100}vw`,
                  height: `${(((width * 4) / 3) * canvasSize) / 100}vw`,
                  backgroundColor: color,
                  color: textColor,
                }}
              >
                {text.repeat(
                  text.length !== 0
                    ? (((defaultFontSize / fontSize) * defaultLength) /
                        text.length) *
                        repeatTimes
                    : 1
                )}
              </div>
            </div>
            <div
              className={cssText.buttomTextContainer}
              style={{
                gap: `${(2 * canvasSize) / 100}vw`,
                fontSize: `${(1.2 * canvasSize) / 100}vw`,
              }}
            >
              <h1>My Bird</h1>
              <span>I love my bird</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TheBird;
