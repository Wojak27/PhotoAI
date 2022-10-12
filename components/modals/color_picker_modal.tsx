import { ModalHooksType } from "@/types/componentTypes"
import { ColorPicker } from "@components/ColorPicker"

const initColorModal = (props: ModalHooksType, onClose: any) => {

    // onHideModal: GenericFunctionType;
    // onShowModal: GenericFunctionType;
    props.onSetModalContent(
        < ColorPicker
            color={"#ff0000"}
            onChange={(color: any) => {
            }}
            onClose={(color: string) => {

            }}
            show={true}


        />
    )
    props.onSetModalFooter(<button onClick={onClose}>close</button>)
    props.onSetModalTitle("Pick color")
    props.onSetModalSize("sm")
}

export default initColorModal