import { PopoverPicker } from "@components/PopoverPicker"
import { ModalHooksType } from "@redux/types"

const initColorModal = (props: ModalHooksType, onClose: any) => {

    // onHideModal: GenericFunctionType;
    // onShowModal: GenericFunctionType;
    props.onSetModalContent(
        < PopoverPicker
            color={"#ff0000"}
            onChange={(color: any) => {
            }}
            onClose={(color: string) => {

            }}

        />
    )
    props.onSetModalFooter(<button onClick={onClose}>close</button>)
    props.onSetModalTitle("Pick color")
    props.onSetModalSize("sm")
}

export default initColorModal